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
