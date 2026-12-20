export interface RoomBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RoomDimensions {
  scale: number;
  halfW: number;
  width: number;
  frontZ: number;
  backZ: number;
  depth: number;
  centerZ: number;
  height: number;
  winHalfW: number;
  winHeight: number;
  wallPierW: number;
  clockX: number;
  clockZ: number;
  leftCredenzaX: number;
  rightShelfX: number;
}

export function getRoomDimensions(roomScale = 1): RoomDimensions {
  const s = Math.max(0.8, Math.min(1.8, roomScale));
  const halfW = 3.2 * s;
  const frontZ = -2.2 - (s - 1) * 1.4;
  const backZ = 3.0 + (s - 1) * 3.2;
  const depth = backZ - frontZ;
  const centerZ = (frontZ + backZ) / 2;
  const height = 3.2 + (s - 1) * 0.85;

  const winHalfW = 2.2 * (1 + (s - 1) * 0.68);
  const winHeight = height - 0.36;
  const wallPierW = Math.max(0.65, halfW - winHalfW);
  const clockX = -(winHalfW + wallPierW * 0.5);
  const clockZ = frontZ + 0.09;

  return {
    scale: s,
    halfW,
    width: halfW * 2,
    frontZ,
    backZ,
    depth,
    centerZ,
    height,
    winHalfW,
    winHeight,
    wallPierW,
    clockX,
    clockZ,
    leftCredenzaX: -(halfW - 0.34),
    rightShelfX: halfW - 0.34,
  };
}

export function getRoomBounds(roomScale = 1): RoomBounds {
  const d = getRoomDimensions(roomScale);
  return {
    minX: -(d.halfW - 0.35),
    maxX: d.halfW - 0.35,
    minY: 0.25,
    maxY: d.height - 0.25,
    minZ: d.frontZ + 0.35,
    maxZ: d.backZ - 0.35,
  };
}

export function getRoomObstacles(roomScale = 1): ObstacleBox[] {
  const d = getRoomDimensions(roomScale);
  const plantZ = d.frontZ + 0.65;
  const obstacles: ObstacleBox[] = [
    // Developer Desk
    { minX: -1.12, maxX: 1.12, minZ: -0.55, maxZ: 0.55 },
    // Chair & Character zone
    { minX: -0.45, maxX: 0.45, minZ: 0.45, maxZ: 1.12 },
    // Left Credenza
    { minX: -d.halfW, maxX: -(d.halfW - 0.78), minZ: -1.05, maxZ: 0.95 },
    // Right Bookshelf
    { minX: d.halfW - 0.78, maxX: d.halfW, minZ: -1.15, maxZ: 0.85 },
    // Front-Left & Front-Right Plants
    { minX: -(d.halfW - 0.2), maxX: -(d.halfW - 0.95), minZ: plantZ - 0.35, maxZ: plantZ + 0.35 },
    { minX: d.halfW - 0.95, maxX: d.halfW - 0.2, minZ: plantZ - 0.35, maxZ: plantZ + 0.35 },
  ];

  // Lounge sofa obstacle when room is expanded into Loft size
  if (d.scale >= 1.2) {
    const sofaZ = d.backZ - 1.05;
    obstacles.push({
      minX: -(d.halfW - 0.35) - 0.55,
      maxX: -(d.halfW - 1.55),
      minZ: sofaZ - 0.55,
      maxZ: sofaZ + 0.55,
    });
  }

  return obstacles;
}

export const DEFAULT_ROOM_BOUNDS: RoomBounds = getRoomBounds(1);
export const DEFAULT_ROOM_OBSTACLES: ObstacleBox[] = getRoomObstacles(1);
