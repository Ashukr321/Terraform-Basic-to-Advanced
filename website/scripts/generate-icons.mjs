// Renders the PWA/Apple PNG icons from src/app/icon.svg. Run: node scripts/generate-icons.mjs
import fs from "node:fs";
import sharp from "sharp";

const svg = fs.readFileSync("src/app/icon.svg", "utf8");
// Maskable: full-bleed background, artwork scaled to 80% so it survives any mask shape.
const maskable = svg
  .replace(/<rect[^>]*\/>/, '<rect width="512" height="512" fill="url(#g)"/>')
  .replace('<g fill="none"', '<g transform="translate(256 256) scale(0.8) translate(-256 -256)" fill="none"');

fs.mkdirSync("public/icons", { recursive: true });
const render = (src, size, out) => sharp(Buffer.from(src)).resize(size, size).png().toFile(out);
await Promise.all([
  render(svg, 192, "public/icons/icon-192x192.png"),
  render(svg, 512, "public/icons/icon-512x512.png"),
  render(maskable, 512, "public/icons/icon-maskable-512x512.png"),
  render(svg, 180, "src/app/apple-icon.png"),
]);
console.log("icons written");
