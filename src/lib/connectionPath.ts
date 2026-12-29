export type Point = readonly [x: number, y: number];

const CURVE_BEND_RATIO = 0.55;

export function getConnectionPath(
  [startX, startY]: Point,
  [endX, endY]: Point
) {
  const columnGap = endX - startX;
  if (columnGap < 1) {
    return `M${startX} ${startY}L${endX} ${endY}`;
  }
  const bend = columnGap * CURVE_BEND_RATIO;
  return `M${startX} ${startY}C${startX + bend} ${startY} ${endX - bend} ${endY} ${endX} ${endY}`;
}
