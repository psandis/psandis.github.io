// A cover drawn from the name, for projects without a screenshot. The same name always
// gets the same colours. Text stays in the middle, which survives both card crops.
const WIDTH = 800;
const HEIGHT = 534;
const covers = new Map<string, HTMLCanvasElement>();

const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

function words(name: string): string[] {
  const parts = name.split(/[-_.]/).filter(Boolean);
  return parts.length > 3 ? [parts.slice(0, 2).join(" "), parts.slice(2).join(" ")] : parts;
}

export function projectCover(name: string, language = ""): HTMLCanvasElement {
  const key = `${name}|${language}`;
  const known = covers.get(key);
  if (known) return known;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const seed = hash(name);
  const hue = 190 + (seed % 80);
  const background = context.createLinearGradient(0, 0, WIDTH, HEIGHT);
  background.addColorStop(0, `hsl(${hue}, 38%, 24%)`);
  background.addColorStop(1, `hsl(${hue + 30}, 45%, 11%)`);
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // A few soft rings, placed by the name
  context.strokeStyle = `hsla(${hue - 20}, 70%, 70%, 0.16)`;
  context.lineWidth = 3;
  for (let ring = 1; ring <= 4; ring++) {
    context.beginPath();
    context.arc((seed % 7) * 110 + 60, (seed % 5) * 100 + 70, ring * 85, 0, Math.PI * 2);
    context.stroke();
  }

  const lines = words(name);
  let size = 128;
  const font = () => `700 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  context.font = font();
  while (size > 40 && Math.max(...lines.map((line) => context.measureText(line).width)) > 480) {
    size -= 4;
    context.font = font();
  }
  size = Math.min(size, 300 / lines.length);
  context.font = font();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#f4f8ff";
  const top = HEIGHT / 2 - ((lines.length - 1) * size) / 2 - (language ? 22 : 0);
  lines.forEach((line, index) => context.fillText(line, WIDTH / 2, top + index * size));

  if (language) {
    context.font = `500 34px ui-monospace, Menlo, monospace`;
    context.fillStyle = `hsl(${hue - 20}, 80%, 76%)`;
    context.fillText(language, WIDTH / 2, top + (lines.length - 1) * size + size / 2 + 40);
  }

  covers.set(key, canvas);
  return canvas;
}

const urls = new Map<string, string>();
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The same cover as a small vector picture, for ordinary images on the page
export function coverUrl(name: string, language = ""): string {
  const key = `${name}|${language}`;
  const known = urls.get(key);
  if (known) return known;

  const seed = hash(name);
  const hue = 190 + (seed % 80);
  const lines = words(name);
  const longest = Math.max(...lines.map((line) => line.length));
  const size = Math.round(Math.min(128, 500 / (longest * 0.58), 300 / lines.length));
  const top = HEIGHT / 2 - ((lines.length - 1) * size) / 2 - (language ? 22 : 0);
  const [x, y] = [(seed % 7) * 110 + 60, (seed % 5) * 100 + 70];
  const rings = [1, 2, 3, 4].map((ring) => `<circle cx="${x}" cy="${y}" r="${ring * 85}"/>`).join("");
  const title = lines.map((line, index) => `<text x="400" y="${top + index * size}" font-size="${size}">${escape(line)}</text>`).join("");
  const note = language ? `<text x="400" y="${top + (lines.length - 1) * size + size / 2 + 40}" font-family="ui-monospace, Menlo, monospace" font-size="34" font-weight="500" fill="hsl(${hue - 20},80%,76%)">${escape(language)}</text>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}"><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue},38%,24%)"/><stop offset="1" stop-color="hsl(${hue + 30},45%,11%)"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/><g fill="none" stroke="hsl(${hue - 20},70%,70%)" stroke-opacity="0.16" stroke-width="3">${rings}</g><g font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="700" fill="#f4f8ff" text-anchor="middle" dominant-baseline="central">${title}${note}</g></svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  urls.set(key, url);
  return url;
}
