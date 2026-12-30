import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SKY_COLORS, type NightSky } from "@/lib/nightSky";
import type { Scene, ShownStar } from "@/lib/nightSkyMotion";
import { paintBackdrop, paintScene } from "./night-sky-painter";

const { white, yellow, mainBlue } = SKY_COLORS;

const SKY: NightSky = {
  width: 40,
  height: 20,
  clouds: [{ x: 20, y: 10, radius: 12, color: mainBlue, opacity: 0.5 }],
  specks: [{ x: 5, y: 6, radius: 1, color: white, opacity: 0.4 }],
  dust: [],
  stars: [],
  constellations: [],
  path: [],
  letters: [],
};

const EMPTY_SCENE: Scene = {
  lean: { x: 0, y: 0 },
  dust: [],
  lines: [],
  stars: [],
  pointerLight: null,
  shootingStar: null,
};

const STAR: ShownStar = {
  x: 10,
  y: 12,
  radius: 2,
  color: yellow,
  opacity: 0.9,
  rayLength: 0,
  halo: { x: 10, y: 12, radius: 8, color: yellow, opacity: 0.3 },
};

const LINE = {
  from: { x: 1, y: 2 },
  to: { x: 3, y: 4 },
  color: white,
  opacity: 0.5,
  width: 1.5,
};

function createContext() {
  const gradient = { addColorStop: vi.fn() };
  return {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    arc: vi.fn(),
    beginPath: vi.fn(),
    createImageData: vi.fn((width: number, height: number) => ({
      data: new Uint8ClampedArray(width * height * 4),
    })),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    drawImage: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    putImageData: vi.fn(),
    setTransform: vi.fn(),
    stroke: vi.fn(),
    gradient,
  };
}

type FakeContext = ReturnType<typeof createContext>;

let context: FakeContext;

function paint(changes: Partial<Scene>) {
  const backdrop = document.createElement("canvas");
  paintScene(
    context as unknown as CanvasRenderingContext2D,
    backdrop,
    { width: 40, height: 20 },
    { ...EMPTY_SCENE, ...changes }
  );
  return backdrop;
}

function getOrder(mock: { mock: { invocationCallOrder: number[] } }) {
  return mock.mock.invocationCallOrder.at(0);
}

function getPaintedPixel(x: number, y: number) {
  const [image] = context.putImageData.mock.calls.at(0) as [ImageData];
  const start = (y * SKY.width + x) * 4;
  return Array.from(image.data.slice(start, start + 4));
}

beforeEach(() => {
  context = createContext();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as never
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("paintBackdrop", () => {
  it("should make a picture with a pixel for every pixel of the screen", () => {
    const { width, height } = paintBackdrop(SKY, 2);

    expect([width, height]).toEqual([80, 40]);
  });

  it("should leave the sky dark blue away from the clouds", () => {
    paintBackdrop(SKY, 1);

    expect(getPaintedPixel(0, 0)).toEqual([...SKY_COLORS.darkBlue, 255]);
  });

  it("should light the sky where a cloud is", () => {
    paintBackdrop(SKY, 1);

    const blue = getPaintedPixel(20, 10).at(2);

    expect(blue).toBeGreaterThan(SKY_COLORS.darkBlue[2] + 40);
  });

  it("should paint the specks on top of the clouds", () => {
    paintBackdrop(SKY, 1);

    expect(context.arc).toHaveBeenCalledWith(5, 6, 1, 0, Math.PI * 2);
    expect(getOrder(context.drawImage)).toBeLessThan(
      Number(getOrder(context.arc))
    );
  });
});

describe("paintScene", () => {
  it("should cover the whole sky with the backdrop", () => {
    const backdrop = paint({});

    expect(context.drawImage).toHaveBeenCalledWith(backdrop, -3, -3, 46, 26);
  });

  it("should move the backdrop a little when the sky leans", () => {
    const backdrop = paint({ lean: { x: 10, y: -5 } });

    const [, left, top] = context.drawImage.mock.calls.at(0) as number[];

    expect(context.drawImage.mock.calls.at(0)?.at(0)).toBe(backdrop);
    expect(left).toBeCloseTo(-1.8);
    expect(top).toBeCloseTo(-3.6);
  });

  it("should paint the dust", () => {
    paint({ dust: [{ x: 7, y: 8, radius: 1, color: white, opacity: 0.6 }] });

    expect(context.arc).toHaveBeenCalledWith(7, 8, 1, 0, Math.PI * 2);
    expect(context.fillStyle).toBe("rgb(255 255 255 / 0.6)");
  });

  it("should paint a line in its own colour and width", () => {
    paint({ lines: [LINE] });

    expect(context.moveTo).toHaveBeenCalledWith(1, 2);
    expect(context.lineTo).toHaveBeenCalledWith(3, 4);
    expect([context.strokeStyle, context.lineWidth]).toEqual([
      "rgb(255 255 255 / 0.5)",
      1.5,
    ]);
  });

  it("should paint the lines behind the stars", () => {
    paint({ lines: [LINE], stars: [STAR] });

    expect(getOrder(context.stroke)).toBeLessThan(
      Number(getOrder(context.fillRect))
    );
  });

  it("should paint a star on top of its halo", () => {
    paint({ stars: [STAR] });

    expect(context.fillRect).toHaveBeenCalledWith(2, 4, 16, 16);
    expect(getOrder(context.fillRect)).toBeLessThan(
      Number(getOrder(context.arc))
    );
  });

  it("should give a star without rays no lines", () => {
    paint({ stars: [STAR] });

    expect(context.stroke).not.toHaveBeenCalled();
  });

  it("should cross two rays over a star that has them", () => {
    paint({ stars: [{ ...STAR, rayLength: 5 }] });

    expect(context.createLinearGradient.mock.calls).toEqual([
      [5, 12, 15, 12],
      [10, 7, 10, 17],
    ]);
  });

  it("should paint the light of the pointer", () => {
    paint({ pointerLight: { ...STAR, x: 30, y: 15 } });

    expect(context.arc).toHaveBeenCalledWith(30, 15, 2, 0, Math.PI * 2);
  });

  it("should let the tail of a shooting star fade out", () => {
    paint({ shootingStar: LINE });

    expect(context.gradient.addColorStop.mock.calls).toEqual([
      [0, "rgb(255 255 255 / 0)"],
      [1, "rgb(255 255 255 / 0.5)"],
    ]);
    expect(context.strokeStyle).toBe(context.gradient);
  });
});
