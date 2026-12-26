import fs from "node:fs";
import path from "node:path";

export type PrivacySection = { heading: string; blocks: ({ kind: "text"; text: string } | { kind: "list"; items: string[] })[] };

/**
 * The Privacy Notice, read from public/legal/privacy.txt: the same file the sign-up window shows and the app carries
 * (app/legal/privacy.txt in the software repo). Line 1 is the title, line 2 the version; then sections apart by an
 * empty line, each starting with its heading. Lines that start with "- " are list items.
 */
export function getPrivacyNotice(): { title: string; version: string; sections: PrivacySection[] } {
  const text = fs.readFileSync(path.join(process.cwd(), "public", "legal", "privacy.txt"), "utf8").replace(/\r\n/g, "\n");
  const parts = text.split(/\n\s*\n/).map((p) => p.split("\n").map((l) => l.trimEnd()).filter((l) => l !== "")).filter((p) => p.length);
  const [title = "", version = ""] = parts.shift() ?? [];
  const sections = parts.map((lines) => {
    const blocks: PrivacySection["blocks"] = [];
    for (const line of lines.slice(1)) {
      const last = blocks[blocks.length - 1];
      if (line.startsWith("- ")) {
        if (last?.kind === "list") last.items.push(line.slice(2));
        else blocks.push({ kind: "list", items: [line.slice(2)] });
      } else blocks.push({ kind: "text", text: line });
    }
    return { heading: lines[0], blocks };
  });
  return { title, version, sections };
}
