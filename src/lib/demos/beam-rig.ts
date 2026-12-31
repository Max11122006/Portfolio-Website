/** Results from the brass beam rig: Young's modulus at each of the five load points. */
export const RIG = {
  lengthMm: 240,
  measuredGPa: [150.6, 135.6, 142.8, 144.8, 144.2],
  published: { low: 102, high: 125 },
  /** Servo angles from the rig's firmware, in degrees. 130 is the rest position. */
  servo: [135, 138, 141, 144, 148],
} as const;

/**
 * E = F·L³ / (3·y·I), so if `hiddenMm` of the beam was really held in the clamp,
 * every result scales by ((L − hidden) / L)³.
 */
export const correctedModulus = (measured: number, hiddenMm: number) =>
  measured * ((RIG.lengthMm - hiddenMm) / RIG.lengthMm) ** 3;

export const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;
