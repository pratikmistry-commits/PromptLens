export type HeatLevel = "good" | "moderate" | "bad";

export const HEATMAP_THRESHOLDS = {
  goodMax: 0.3,
  moderateMax: 0.6
} as const;

export function getHeatLevel(density: number): HeatLevel {
  if (density <= HEATMAP_THRESHOLDS.goodMax) {
    return "good";
  }

  if (density <= HEATMAP_THRESHOLDS.moderateMax) {
    return "moderate";
  }

  return "bad";
}
