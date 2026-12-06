export type Format = "raw" | "display" | "equation" | "inline";

export const formatTitles: Record<Format, string> = {
  raw: "Raw LaTeX",
  display: "$$ Block",
  equation: "Equation Environment",
  inline: "Inline $",
};

export function wrap(tex: string, format: Format): string {
  switch (format) {
    case "raw":
      return tex;
    case "display":
      return `$$\n${tex}\n$$`;
    case "equation":
      return `\\begin{equation}\n${tex}\n\\end{equation}`;
    case "inline":
      // Line breaks inside $...$ are legal TeX but break many Markdown renderers.
      return `$${tex.replace(/\s*\n\s*/g, " ")}$`;
  }
}
