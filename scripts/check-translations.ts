// Lists every English text the website shows that has no translation in one of
// its languages, and every translation nothing uses any more.
//
//   npm run check:translations            the numbers, and what is missing
//   npm run check:translations -- --json  the missing texts, ready to fill in
//
// Texts are found in the code itself: inside tx("...") and <T>...</T>, and in
// the places listed below, whose texts are passed on to one of those two. The
// admin and the partner pages are in English only and are left out. Ends with
// an error when something is missing.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { days } from "../src/components/home/days";
import { aiAutomationTiers } from "../src/lib/data/ai-automation-pricing";
import { pricingGroups } from "../src/lib/data/pricing-detailed";
import { sectors } from "../src/lib/data/sectors";
import ar from "../src/lib/i18n/dictionaries/ar";
import es from "../src/lib/i18n/dictionaries/es";
import fr from "../src/lib/i18n/dictionaries/fr";
import pt from "../src/lib/i18n/dictionaries/pt";
import zh from "../src/lib/i18n/dictionaries/zh";
import type { Dictionary } from "../src/lib/i18n/translations";
import english from "../src/lib/i18n/ui/en";
import { siteMap } from "../src/lib/site-map";

const SRC = join(process.cwd(), "src");
/** In English only: the admin, the partner pages, emails and receipts. Long texts are translated by Claude when they are read. */
const NOT_TRANSLATED = [
  /^app\/(admin|partner|offline|privacy|terms|invoice|receipt|layout|manifest|global-error)/,
  /^app\/api\/(bookings|cloudinary\/sign\/|cron|flutterwave|invoice|partner|paystack\/(verify|webhook)|push|track|whatsapp)/,
  /^components\/(admin|partner|payout|copy-link|logo-triple-tap)/,
  /^lib\/(i18n|site-map|terms-content|paystack-payment|whatsapp|data\/(blog|notice|posts))/,
  /^lib\/.*(email|pdf|agreement|letter|commission|google|scoping|receipt)/,
];
/** What goes to the studio, to an inbox or into the database. */
const NOT_ON_THE_PAGE = /^(pageMeta|letter|notifyStudio|notifyAdminsPush|notifyFlowmint|sendBrevoEmail|sendPushToUser)$|\.create$/;
/** Names and addresses in the code: serviceInterest, IN_REVIEW, /pricing, https:// */
const A_NAME = /^([a-z][A-Za-z-]*|[A-Z_]+|\/.*|https?:\/\/\S*)$/;

/** Attributes whose text a component hands to tx(). */
const SHOWN_ATTRIBUTES = /^(message|title|lead|label|placeholder|empty|button|busy|done|example|text|items|points|question)$/;
/** The same for the fields of the lists kept beside the components. */
const SHOWN_FIELDS = /^(title|text|label|when|why|q|a|note|headline|item|detail|weekday|scribbles|error|message|empty)$/;
const SHOWN_CALLS = /^(setProblem|label)$|\.(min|max|email|url|refine|regex)$/;
const SHOWN_LISTS =
  /^(words|starters|ASSISTANT_STARTERS|timings|choices|steps|points|items|lines|timelines|bookingStatus|applicationStatus|meetingName)$/;

/** Read from the database or passed on by an error, where this script can't follow them. */
const ALSO_SHOWN = [
  "New message from NOBS AGENT",
  "We answered your enquiry",
  "Your project is delivered",
  "That file is too big. Send one under 10 MB.",
];

/** Names stay as they are in every language. */
const STAYS = new Set(["NOBS AGENT", "GitHub", "LinkedIn", "Starter AI", "Growth AI", "Enterprise AI"]);

const found = new Map<string, string>();
/** The t("...") keys in use. t(`res${id}_title`) counts for res1_title, res2_title and so on. */
const keys: RegExp[] = [];

function add(text: string, where: string) {
  if (/\p{L}{2}/u.test(text) && !STAYS.has(text) && !found.has(text)) found.set(text, where);
}

function readCode(file: string) {
  const name = relative(SRC, file);
  if (NOT_TRANSLATED.some((part) => part.test(name))) return;
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const at = (node: ts.Node) => `${name}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;

  /** The texts an expression can turn out to be: a ? "one" : "other", ["one", "other"]. */
  const texts = (node: ts.Node | undefined, mayBeAName = true): void => {
    if (!node) return;
    const all = (nodes: readonly ts.Node[]) => nodes.forEach((one) => texts(one, mayBeAName));
    if (ts.isStringLiteralLike(node)) {
      if (!mayBeAName || !A_NAME.test(node.text)) add(node.text, at(node));
    } else if (ts.isConditionalExpression(node)) all([node.whenTrue, node.whenFalse]);
    else if (ts.isBinaryExpression(node) && /^(\?\?|\|\|)$/.test(node.operatorToken.getText())) all([node.left, node.right]);
    else if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isJsxExpression(node)) {
      texts(node.expression, mayBeAName);
    } else if (ts.isArrayLiteralExpression(node)) all(node.elements);
    else if (ts.isObjectLiteralExpression(node)) {
      all(node.properties.filter(ts.isPropertyAssignment).map((field) => field.initializer));
    }
  };

  const visit = (node: ts.Node): void => {
    // Page titles for the browser and for search results stay in English.
    if (ts.isVariableDeclaration(node) && node.name.getText() === "metadata") return;
    if (ts.isCallExpression(node)) {
      const called = node.expression.getText();
      if (NOT_ON_THE_PAGE.test(called)) return;
      const [first] = node.arguments;
      if (called === "tx") texts(first, false);
      else if (called === "heading") node.arguments.forEach((one) => texts(one, false));
      else if (called === "t" && first) {
        if (ts.isStringLiteral(first)) keys.push(new RegExp(`^${first.text}$`));
        else if (ts.isTemplateExpression(first)) {
          keys.push(new RegExp(`^${first.head.text}${first.templateSpans.map((span) => `\\w+${span.literal.text}`).join("")}$`));
        }
      }
      else if (SHOWN_CALLS.test(called)) texts(node.arguments.at(-1));
    } else if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === "T") {
      for (const child of node.children) {
        if (ts.isJsxText(child)) add(child.text.replace(/\s*\n\s*/g, " ").trim(), at(child));
        else texts(child, false);
      }
    } else if (ts.isJsxAttribute(node) && SHOWN_ATTRIBUTES.test(node.name.getText())) texts(node.initializer);
    else if (ts.isPropertyAssignment(node) && SHOWN_FIELDS.test(node.name.getText())) texts(node.initializer);
    else if (ts.isVariableDeclaration(node) && SHOWN_LISTS.test(node.name.getText())) texts(node.initializer);
    // What a component shows unless it is told otherwise: { label = "Your message" }
    else if (ts.isBindingElement(node) && SHOWN_ATTRIBUTES.test(node.name.getText())) texts(node.initializer);
    ts.forEachChild(node, visit);
  };
  visit(source);
}

for (const entry of readdirSync(SRC, { recursive: true, withFileTypes: true })) {
  if (entry.isFile() && /\.tsx?$/.test(entry.name)) readCode(join(entry.parentPath, entry.name));
}
for (const d of days) {
  const own = [d.label, d.headline, d.item, d.detail, d.weekday, ...d.scribbles, ...d.entries.flatMap((e) => [e.text, e.note])];
  own.forEach((text) => add(text, `demo ${d.id}`));
}
for (const s of sectors) {
  const own = [s.name, s.run, s.job, s.headline, s.lead, s.service, s.example, s.timeline, ...s.assistant];
  own.push(...s.tasks.flatMap((task) => [task.title, task.text]), ...s.questions.flatMap(({ q, a }) => [q, a]));
  own.forEach((text) => add(text, `sector ${s.slug}`));
}
for (const { items, title, description } of pricingGroups) {
  [title, description].forEach((text) => add(text, "package group"));
  for (const p of items) [p.name, ...p.bullets].forEach((text) => add(text, `package ${p.name}`));
}
for (const p of aiAutomationTiers) [p.name, p.audience, p.summary, ...p.inclusions].forEach((text) => add(text, `package ${p.name}`));
for (const page of siteMap) {
  if (page.access === "public" || page.access === "client") [page.label, page.section].forEach((text) => add(text, "site map"));
}

ALSO_SHOWN.forEach((text) => add(text, "from the database or an error"));

const json = process.argv.includes("--json");
let missing = 0;
if (!json) {
  const idle = Object.keys(english).filter((key) => !keys.some((used) => used.test(key)));
  console.log(`${Object.keys(english).length} short texts by key, ${idle.length} not used any more`);
  idle.forEach((key) => console.log(`  unused  ui  ${key}`));
}
for (const [code, words] of Object.entries<Dictionary>({ fr, es, pt, ar, zh })) {
  const texts = [...found].filter(([text]) => !words.text[text]);
  const names = Object.keys(english).filter((key) => !words.ui[key]);
  // "{amount} left" has to keep its {amount}.
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  const broken = Object.entries(words.text).filter(([text, translated]) => holes(text) !== holes(translated));
  const unused = Object.keys(words.text).filter((text) => !found.has(text));
  missing += texts.length + names.length + broken.length;
  if (json) {
    console.log(JSON.stringify({ code, missing: Object.fromEntries(texts) }, null, 1));
    continue;
  }
  console.log(`${code}: ${found.size - texts.length} of ${found.size} texts, ${unused.length} not used any more`);
  texts.forEach(([text, where]) => console.log(`  missing  ${where}  ${text}`));
  names.forEach((key) => console.log(`  missing  ui  ${key}`));
  broken.forEach(([text]) => console.log(`  a {word} differs  ${text}`));
  unused.forEach((text) => console.log(`  unused  ${text}`));
}
process.exit(missing ? 1 : 0);
