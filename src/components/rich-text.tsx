/** Text typed in the admin. Each line is a paragraph, and lines that start with "-" become a list. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const blocks: (string | string[])[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const item = line.match(/^(?:[-•*]|\d+[.)])\s+(.+)$/)?.[1];
    const last = blocks[blocks.length - 1];
    if (!item) blocks.push(line);
    else if (Array.isArray(last)) last.push(item);
    else blocks.push([item]);
  }

  return (
    <div className={`max-w-[68ch] space-y-4 ${className}`}>
      {blocks.map((block, i) =>
        Array.isArray(block) ? (
          <ul key={i} dir="auto" className="list-disc space-y-1.5 ps-5 marker:text-action">
            {block.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i} dir="auto">
            {block}
          </p>
        ),
      )}
    </div>
  );
}
