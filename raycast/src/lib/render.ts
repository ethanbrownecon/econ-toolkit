import { mathjax } from "mathjax-full/js/mathjax.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import { SVG } from "mathjax-full/js/output/svg.js";
import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
import "mathjax-full/js/input/tex/ams/AmsConfiguration.js";
import "mathjax-full/js/input/tex/boldsymbol/BoldsymbolConfiguration.js";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const document = mathjax.document("", {
  InputJax: new TeX({
    packages: ["base", "ams", "boldsymbol"],
    // Surface bad TeX as an exception instead of a red error box.
    formatError: (_: unknown, error: Error) => {
      throw error;
    },
  }),
  OutputJax: new SVG({ fontCache: "local" }),
});

const PIXELS_PER_EX = 9;
const MAX_WIDTH = 440;

/** Renders display math to a standalone SVG string in the given text color. */
export function renderSvg(tex: string, color: string): string {
  const node = document.convert(tex, { display: true });
  const svg = adaptor.innerHTML(node);
  const [, width] = /width="([\d.]+)ex"/.exec(svg) ?? [];
  const [, height] = /height="([\d.]+)ex"/.exec(svg) ?? [];
  if (!width || !height) throw new Error("MathJax returned an SVG without a size");

  const scale = Math.min(PIXELS_PER_EX, MAX_WIDTH / Number(width));
  return svg
    .replace(/width="[\d.]+ex"/, `width="${Math.ceil(Number(width) * scale)}"`)
    .replace(/height="[\d.]+ex"/, `height="${Math.ceil(Number(height) * scale)}"`)
    .replace(/currentColor/g, color);
}
