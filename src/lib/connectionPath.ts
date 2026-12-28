export type Point = readonly [x: number, y: number];
export type ConnectionKind = "main" | "other";

const CURVE_BEND_RATIO = 0.8;
const SMALLEST_OUTWARD_BEND = 0.8;
const LARGEST_OUTWARD_BEND = 1.3;
const FULL_BEND_DISTANCE = 1000;

function getOutwardBend(laneWidth: number, distance: number) {
  return (
    laneWidth *
    Math.min(
      LARGEST_OUTWARD_BEND,
      SMALLEST_OUTWARD_BEND + distance / FULL_BEND_DISTANCE
    )
  );
}

export function getConnectionPath(
  [startX, startY]: Point,
  [endX, endY]: Point,
  kind: ConnectionKind
) {
  const columnGap = endX - startX;
  if (columnGap < 1) {
    const bend = getOutwardBend(startX, Math.abs(endY - startY));
    return `M${startX} ${startY}C${startX - bend} ${startY} ${endX - bend} ${endY} ${endX} ${endY}`;
  }
  if (kind === "main") {
    return `M${startX} ${startY}L${endX} ${endY}`;
  }
  const bend = columnGap * CURVE_BEND_RATIO;
  return `M${startX} ${startY}C${startX + bend} ${startY} ${endX - bend} ${endY} ${endX} ${endY}`;
}
