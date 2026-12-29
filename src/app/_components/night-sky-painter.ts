import {
  createRandom,
  SKY_COLORS,
  type Color,
  type Dot,
  type NightSky,
  type Size,
} from "@/lib/nightSky";
import type { Line, Scene, ShownStar } from "@/lib/nightSkyMotion";

const NOISE_SEED = 11;
const NOISE_STRENGTH = 1.1;
const FAINTEST_NOISY_LIGHT = 0.2;
const LIGHT_CELL = 8;
const CHANNELS = [0, 1, 2] as const;
const BACKDROP_MARGIN = 3;
const BACKDROP_LEAN = 0.12;
const FULL_TURN = Math.PI * 2;

function toCssColor([red, green, blue]: Color, opacity: number) {
  return `rgb(${red} ${green} ${blue} / ${opacity})`;
}

function createCanvas({ width, height }: Size) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return {
    canvas,
    context: canvas.getContext("2d") as CanvasRenderingContext2D,
  };
}

function addLight(light: Float32Array, columns: number, cloud: Dot) {
  light.forEach((value, index) => {
    const cell = Math.floor(index / CHANNELS.length);
    const x = (cell % columns) * LIGHT_CELL - cloud.x;
    const y = Math.floor(cell / columns) * LIGHT_CELL - cloud.y;
    const reach = 1 - (x * x + y * y) / cloud.radius ** 2;
    if (reach > 0) {
      const channel = cloud.color[index % CHANNELS.length] as number;
      light[index] = value + channel * cloud.opacity * reach ** 2;
    }
  });
}

function paintClouds({ width, height, clouds }: NightSky) {
  const size = { width: Math.ceil(width), height: Math.ceil(height) };
  const columns = Math.ceil(size.width / LIGHT_CELL) + 2;
  const rows = Math.ceil(size.height / LIGHT_CELL) + 2;
  const light = new Float32Array(columns * rows * CHANNELS.length);
  clouds.forEach((cloud) => addLight(light, columns, cloud));

  const { canvas, context } = createCanvas(size);
  const image = context.createImageData(size.width, size.height);
  const random = createRandom(NOISE_SEED);
  const rowOfLight = columns * CHANNELS.length;

  for (let y = 0; y < size.height; y++) {
    const row = Math.floor(y / LIGHT_CELL);
    const down = y / LIGHT_CELL - row;
    for (let x = 0; x < size.width; x++) {
      const column = Math.floor(x / LIGHT_CELL);
      const across = x / LIGHT_CELL - column;
      const corner = (row * columns + column) * CHANNELS.length;
      const pixel = (y * size.width + x) * 4;
      const noise = (random() + random() - 1) * NOISE_STRENGTH;
      for (const channel of CHANNELS) {
        const start = corner + channel;
        const top =
          (light[start] as number) * (1 - across) +
          (light[start + 3] as number) * across;
        const bottom =
          (light[start + rowOfLight] as number) * (1 - across) +
          (light[start + rowOfLight + 3] as number) * across;
        const added = top * (1 - down) + bottom * down;
        image.data[pixel + channel] =
          SKY_COLORS.darkBlue[channel] +
          added +
          (added > FAINTEST_NOISY_LIGHT ? noise : 0);
      }
      image.data[pixel + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function paintDot(
  context: CanvasRenderingContext2D,
  { x, y, radius, color, opacity }: Dot
) {
  context.fillStyle = toCssColor(color, opacity);
  context.beginPath();
  context.arc(x, y, radius, 0, FULL_TURN);
  context.fill();
}

function paintHalo(
  context: CanvasRenderingContext2D,
  { x, y, radius, color, opacity }: Dot
) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, toCssColor(color, opacity));
  gradient.addColorStop(0.45, toCssColor(color, opacity * 0.42));
  gradient.addColorStop(1, toCssColor(color, 0));
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function strokeLine(
  context: CanvasRenderingContext2D,
  { from, to, width }: Pick<Line, "from" | "to" | "width">,
  style: string | CanvasGradient
) {
  context.strokeStyle = style;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();
}

function paintRay(
  context: CanvasRenderingContext2D,
  color: Color,
  line: Pick<Line, "from" | "to" | "width">
) {
  const { from, to } = line;
  const gradient = context.createLinearGradient(from.x, from.y, to.x, to.y);
  gradient.addColorStop(0, toCssColor(color, 0));
  gradient.addColorStop(0.5, toCssColor(color, 0.6));
  gradient.addColorStop(1, toCssColor(color, 0));
  strokeLine(context, line, gradient);
}

function paintStar(context: CanvasRenderingContext2D, star: ShownStar) {
  const { x, y, color, rayLength } = star;
  paintHalo(context, star.halo);
  if (rayLength > 0) {
    paintRay(context, color, {
      from: { x: x - rayLength, y },
      to: { x: x + rayLength, y },
      width: 1,
    });
    paintRay(context, color, {
      from: { x, y: y - rayLength },
      to: { x, y: y + rayLength },
      width: 1,
    });
  }
  paintDot(context, star);
}

function paintShootingStar(context: CanvasRenderingContext2D, line: Line) {
  const { from, to, color, opacity } = line;
  const gradient = context.createLinearGradient(from.x, from.y, to.x, to.y);
  gradient.addColorStop(0, toCssColor(color, 0));
  gradient.addColorStop(1, toCssColor(color, opacity));
  strokeLine(context, line, gradient);
}

export function paintBackdrop(sky: NightSky, pixelRatio: number) {
  const { canvas, context } = createCanvas({
    width: sky.width * pixelRatio,
    height: sky.height * pixelRatio,
  });
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.drawImage(paintClouds(sky), 0, 0, sky.width, sky.height);
  sky.specks.forEach((speck) => paintDot(context, speck));
  return canvas;
}

export function paintScene(
  context: CanvasRenderingContext2D,
  backdrop: HTMLCanvasElement,
  { width, height }: Size,
  scene: Scene
) {
  context.drawImage(
    backdrop,
    scene.lean.x * BACKDROP_LEAN - BACKDROP_MARGIN,
    scene.lean.y * BACKDROP_LEAN - BACKDROP_MARGIN,
    width + BACKDROP_MARGIN * 2,
    height + BACKDROP_MARGIN * 2
  );
  scene.dust.forEach((dot) => paintDot(context, dot));
  scene.lines.forEach((line) =>
    strokeLine(context, line, toCssColor(line.color, line.opacity))
  );
  scene.stars.forEach((star) => paintStar(context, star));
  if (scene.pointerLight) {
    paintStar(context, scene.pointerLight);
  }
  if (scene.shootingStar) {
    paintShootingStar(context, scene.shootingStar);
  }
}
