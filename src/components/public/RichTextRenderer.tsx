import React from "react";

export function RichTextRenderer({ content }: { content: string }) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5 text-[#383838] leading-relaxed text-[16px]">
      {blocks.map((block, idx) => {
        if (block.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="text-2xl font-bold text-[#15161C] pt-3"
              style={{ fontFamily: "var(--outfit-font)" }}
            >
              {block.replace(/^###\s+/, "")}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="text-3xl font-bold text-[#15161C] pt-4"
              style={{ fontFamily: "var(--outfit-font)" }}
            >
              {block.replace(/^##\s+/, "")}
            </h2>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        const isBulletList = lines.every((l) => l.startsWith("- ") || l.startsWith("• "));
        if (isBulletList) {
          return (
            <ul key={idx} className="space-y-3 pl-1">
              {lines.map((line, li) => {
                const cleaned = line.replace(/^[-•]\s+/, "");
                return (
                  <li key={li} className="flex items-start gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#85BF18] shrink-0 mt-2" />
                    <span>{renderBoldSegments(cleaned)}</span>
                  </li>
                );
              })}
            </ul>
          );
        }

        return <p key={idx}>{renderBoldSegments(block)}</p>;
      })}
    </div>
  );
}

function renderBoldSegments(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[#15161C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}
