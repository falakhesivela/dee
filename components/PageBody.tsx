// The text of an extra page, written by the owner in plain text: an empty
// line between paragraphs, "## " at the start of a line for a subheading and
// "- " for a bullet point. It's turned into elements here, never into HTML,
// so nothing the owner types can change how the page works.

type Part = { kind: "p"; text: string } | { kind: "h2"; text: string } | { kind: "ul"; items: string[] };

export function parseBody(body: string): Part[] {
  const parts: Part[] = [];
  for (const chunk of body.split(/\n\s*\n/)) {
    let lines: string[] = [];
    let list: string[] | null = null;
    const endParagraph = () => {
      if (lines.length > 0) parts.push({ kind: "p", text: lines.join("\n") });
      lines = [];
    };
    for (const line of chunk.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("## ")) {
        endParagraph();
        list = null;
        parts.push({ kind: "h2", text: trimmed.slice(3).trim() });
      } else if (/^[-•*] /.test(trimmed)) {
        endParagraph();
        if (!list) {
          list = [];
          parts.push({ kind: "ul", items: list });
        }
        list.push(trimmed.slice(2).trim());
      } else if (trimmed) {
        list = null;
        lines.push(trimmed);
      }
    }
    endParagraph();
  }
  return parts;
}

export function PageBody({ body }: { body: string }) {
  return parseBody(body).map((part, i) => {
    switch (part.kind) {
      case "h2":
        return (
          <h2 key={i} className="mt-4 mb-0 font-display text-[26px] leading-[1.25] font-normal text-navy">
            {part.text}
          </h2>
        );
      case "ul":
        return (
          <ul key={i} className="m-0 flex list-disc flex-col gap-2 pl-5 marker:text-gold">
            {part.items.map((item, j) => (
              <li key={j} className="text-[17px] leading-[1.7]">
                {item}
              </li>
            ))}
          </ul>
        );
      case "p":
        return (
          <p key={i} className="m-0 text-[17px] leading-[1.75] whitespace-pre-line">
            {part.text}
          </p>
        );
    }
  });
}
