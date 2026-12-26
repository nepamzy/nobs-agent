import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { contactDetails } from "@/lib/contact-details";

// The page people see when their phone has no internet. The service worker
// (public/sw.js) keeps a copy, so everything it needs is inside it: no
// stylesheet, no script file, no picture to fetch.
export const dynamic = "force-static";

const words = {
  en: ["You’re offline", "This page needs the internet. Check your data or Wi-Fi, then try again.", "Try again", "Calls still work:"],
  fr: ["Vous êtes hors ligne", "Cette page a besoin d’Internet. Vérifiez vos données ou le Wi-Fi, puis réessayez.", "Réessayer", "Les appels marchent encore :"],
  es: ["Sin conexión", "Esta página necesita internet. Revisa tus datos o el wifi e inténtalo de nuevo.", "Intentar de nuevo", "Las llamadas aún funcionan:"],
  pt: ["Você está sem internet", "Esta página precisa de internet. Verifique os dados ou o Wi-Fi e tente de novo.", "Tentar de novo", "As ligações ainda funcionam:"],
  ar: ["أنت غير متصل بالإنترنت", "تحتاج هذه الصفحة إلى الإنترنت. تحقق من البيانات أو الواي فاي ثم حاول مرة أخرى.", "حاول مرة أخرى", "المكالمات ما زالت تعمل:"],
  zh: ["您已离线", "此页面需要网络。请检查移动数据或 Wi-Fi，然后重试。", "重试", "仍可拨打电话："],
};

export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/logo-mark.svg"), "utf8");
  const { phone, phoneHref } = contactDetails();
  const [title, text, retry, calls] = words.en;

  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#12151d">
<title>${title}</title>
<style>
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; align-items: center; background: #12151d; color: #ffffff; font: 18px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { width: min(100% - 40px, 34rem); margin: 0 auto; padding: 40px 0 72px; }
  svg { width: 60px; height: 60px; display: block; }
  h1 { font-size: clamp(2.2rem, 9vw, 3.2rem); line-height: 1.08; letter-spacing: -.02em; margin: 24px 0 12px; }
  p { margin: 0 0 28px; font-size: 1.125rem; }
  button { font: inherit; font-weight: 700; min-height: 52px; padding: 0 28px; border: 0; border-radius: 12px; background: #e4b343; color: #12151d; cursor: pointer; }
  button:focus-visible, a:focus-visible { outline: 3px solid #3ed6c4; outline-offset: 3px; }
  a { color: inherit; font-weight: 700; text-underline-offset: .2em; }
  .call { margin: 28px 0 0; }
</style>
</head>
<body>
<main>
  ${logo}
  <h1 data-w="0">${title}</h1>
  <p data-w="1">${text}</p>
  <button type="button" data-w="2" onclick="location.reload()">${retry}</button>
  ${phone ? `<p class="call"><span data-w="3">${calls}</span> <a href="${phoneHref}" dir="ltr">${phone}</a></p>` : ""}
</main>
<script>
  var words = ${JSON.stringify(words)};
  var lang = (document.cookie.match(/(?:^|; )nobs_lang=(\\w+)/) || [])[1];
  if (words[lang]) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = words[lang][0];
    document.querySelectorAll("[data-w]").forEach(function (el) { el.textContent = words[lang][el.dataset.w]; });
  }
  addEventListener("online", function () { location.reload(); });
</script>
</body>
</html>`;

  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
