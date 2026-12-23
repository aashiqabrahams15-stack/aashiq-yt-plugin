// Finals: --props='{"q":2}' --scale=2 = true 2160x3840 (3D drawn at full 4K, 2x textures, smooth edges). Default 0.67 = fast previews only.
import { getInputProps } from "remotion";
export const Q3D = Number(getInputProps().q ?? 0.67);
export const TEX = Q3D > 1 ? 2 : 1;
/** how much wider every shot sees than its camera key says (owner rule 23 Dec 2026: bigger, wider backgrounds) */
export const WIDE = Number(getInputProps().wide ?? 1.18);
export const widen = (fov: number) => 2 * Math.atan(Math.tan(fov * Math.PI / 360) * WIDE) * 180 / Math.PI;
