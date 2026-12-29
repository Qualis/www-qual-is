export const COVER_SIZE = { width: 300, height: 124 };

type Circle = readonly [x: number, y: number, radius: number];

type Box = readonly [
  left: number,
  top: number,
  width: number,
  height: number,
  cornerRadius?: number,
];

function drawCircle([x, y, radius]: Circle) {
  const halfTurn = `a${radius} ${radius} 0 1 0`;
  return `M${x - radius} ${y}${halfTurn} ${2 * radius} 0${halfTurn} ${-2 * radius} 0Z`;
}

function drawBox([left, top, width, height, cornerRadius = 0]: Box) {
  const corner = `a${cornerRadius} ${cornerRadius} 0 0 1`;
  const across = width - 2 * cornerRadius;
  const down = height - 2 * cornerRadius;
  return [
    `M${left + cornerRadius} ${top}h${across}`,
    `${corner} ${cornerRadius} ${cornerRadius}v${down}`,
    `${corner} ${-cornerRadius} ${cornerRadius}h${-across}`,
    `${corner} ${-cornerRadius} ${-cornerRadius}v${-down}`,
    `${corner} ${cornerRadius} ${-cornerRadius}Z`,
  ].join("");
}

export function circles(...places: readonly Circle[]): string {
  return places.map(drawCircle).join("");
}

export function boxes(...places: readonly Box[]): string {
  return places.map(drawBox).join("");
}
