// "Rumah Kentang" Part 1 — FULL production story: 21 shots driven by work/plan.json
// (boundaries at mid-gap between voice takes; 0,3 s dissolves centred on boundaries).
// Cameras are per-shot-kind glides (the skill's signature smootherstep moves); staging lives in world.ts.
import { LAYOUT, PLAN } from "./plandata";

export const FPS = 24;
export const TOTAL = PLAN.total_f;
export const D0 = 0;
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// ---------------- bridge stubs (unused; kept so cast.ts compiles unchanged) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4);
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1;
export const SNAP = 34.62, DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) => lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau);
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26);
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;
export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);
export const bridgeState = (_id: number, _t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};
export const kickAt = (_t: number) => 0;
export const keyEnd = (_id: number, f: number) => f;

// ---------------- layout constants (must match world.ts construction) ----------------
export const HOUSE_C: V3 = [12.5, 0, -18];
export const KITCHEN_POS: V3 = [7.44, 2.45, -16.2]; // kitchen window of the remodelled colonial house (green shutters)
export const WINDOW_POS: V3 = KITCHEN_POS;
export const GATE_Z = -12.8;                          // where Raka stops on night 2
export const WARUNG = { counter: [-6.35, 1.05, 20.0] as V3, udin: [-7.35, 0, 19.6] as V3, raka: [-5.35, 0, 20.9] as V3, park: [-4.6, 0, 23.6] as V3 };
export const UDIN_HEAD: V3 = [-7.35, 1.52, 19.6];
export const RAKA_HEAD: V3 = [-5.35, 1.5, 20.9];
export const RAKA_HEAD_SEATED: V3 = [-5.35, 1.24, 20.9]; // Part 3: Raka duduk di bangku warung

// bike paths shared by story (camera/dof) and world (staging)
export const ride1Z = (u: number) => 13 - 22.5 * u;          // N2 ride: z 13 -> -9.5
export const orderZ = (u: number) => 9 - 12 * u;             // N7 ride: z 9 -> -3
export const titikZ = (u: number) => -3 - 5.5 * easeOut(u);  // N8: slows as he nears
export const pulangPath = (u: number): V3 => {               // N6: warung -> street -> -z
  if (u < 0.3) return [WARUNG.park[0], 0, WARUNG.park[2]];
  const v = glide((u - 0.3) / 0.7);
  return [-4.6 + (1.2 + 4.6) * Math.min(1, v * 1.6), 0, 23.6 - 27 * v];
};
export const bikeAt = (f: number): V3 => {
  const s = shotAt(f);
  const u = glide((f - s.a) / Math.max(1, s.b - s.a));
  switch (s.kind) {
    case "ride1": return [1.2, 0, ride1Z(u)];
    case "order": return [1.2, 0, orderZ(u)];
    case "titik": return [1.2, 0, titikZ((f - s.a) / Math.max(1, s.b - s.a))];
    case "pulang": return pulangPath((f - s.a) / Math.max(1, s.b - s.a));
    // Part 3: bike parked beside the warung for all conversation shots; rides only in p3rideN7
    case "p3warungW": case "p3raka1": case "p3udin1": case "p3udin2": case "p3udin3":
    case "p3udin4": case "p3udin5": case "p3udin6": case "p3raka2": case "p3raka3":
    case "p3raka4": return [WARUNG.park[0], 0, WARUNG.park[2]];
    case "p3rideN7": return pulangPath((f - s.a) / Math.max(1, s.b - s.a));
    case "p3houseN2": case "p3kitchenN3": case "p3fireN4": case "p3houseN5":
    case "p3streetN6": case "p3final": return [1.6, 0, GATE_Z];
    case "p4gate": case "p4call": case "p4kitchen": case "p4voice1": case "p4face":
    case "p4steps": case "p4voice2": case "p4face2": case "p4fade": case "p4thanks":
    case "p4street": case "p4house": case "card": return [1.6, 0, GATE_Z];
    case "p4udin": case "p4raka": return [WARUNG.park[0], 0, WARUNG.park[2]];
    case "bau1": case "house1": case "bau2": return [1.2, 0, -10.5];
    case "rakaF": case "pagar": case "noni": return [1.6, 0, GATE_Z];
    // Part 2: the bike stays parked at the gate (engine off) for the whole part
    case "p2gate": case "p2call": case "p2phone": case "p2face": case "p2kitchen":
    case "p2hum": case "p2window": case "p2call2": case "p2silence": case "p2voice1":
    case "p2face2": case "p2name": case "p2wide2": case "p2call3": case "p2voice2":
    case "p2fence": case "p2back": case "p2voice3": case "p2bike": case "p2cancel":
    case "p2final": case "card": return [1.6, 0, GATE_Z];
    default: return [WARUNG.park[0], 0, WARUNG.park[2]];
  }
};

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "march" | "fall" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean; kind: string };
export const SHOTS: ShotDef[] = PLAN.shots.map((s, i) => ({
  id: i + 1, a: s.f0, b: s.f1, light: (["p4udin","p4raka","p4house"].includes(s.id) ? "golden" : "night") as Light, crowd: "none" as Crowd, tau: (t: number) => t, kind: s.id,
}));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -1000;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FADE = 8; // frames of dissolve, centred on each boundary (boundary = mid-gap)
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = shotAt(f);
  if (s.id > 1 && f - s.a < FADE / 2) {
    const u = (f - (s.a - FADE / 2)) / FADE;
    return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: clamp01(u) }];
  }
  if (s.id < SHOTS.length && s.b - f <= FADE / 2) {
    const u = (f - (s.b - FADE / 2)) / FADE;
    return [{ id: s.id, alpha: 1 }, { id: s.id + 1, alpha: clamp01(u) }];
  }
  return [{ id: s.id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const LAUGH_F = Math.round(LAYOUT.laugh.start * FPS);
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = glide((f - s.a) / Math.max(1, s.b - s.a));
  const ur = (f - s.a) / Math.max(1, s.b - s.a);
  switch (s.kind) {
    case "estab": return { pos: lerp3([-3.2, 4.4, 13], [-1.8, 2.2, 1.0], u), look: lerp3([7.5, 3.6, -17.5], [7.5, 2.7, -16.5], u), fov: 44 - 4 * u, roll: 0.01 };
    case "ride1": { const bz = ride1Z(u); return { pos: [-6.4 + 1.2 * u, 2.0 - 0.2 * u, bz + 6.2 - 1.2 * u], look: [1.2, 1.05, bz - 0.4], fov: 42, roll: 0.015 }; }
    case "bau1": return { pos: lerp3([-1.8, 1.5, -5.6], [-1.2, 1.45, -6.6], u), look: [1.2, 1.35, -10.3], fov: 40, roll: 0.01 };
    case "house1": return { pos: lerp3([3.4, 1.25, -4.5], [4.6, 1.5, -9.5], u), look: lerp3([7.5, 3.0, -18], [7.5, 2.3, -16.2], u), fov: 40, roll: 0.008 };
    case "bau2": return { pos: lerp3([0.4, 1.6, -15.8], [0.7, 1.55, -14.9], u), look: [1.2, 1.3, -10.6], fov: 38, roll: 0.01 };
    case "warungW": return { pos: lerp3([2.6, 2.3, 28.5], [1.8, 2.1, 27.2], u), look: [-6.6, 1.1, 20.3], fov: 44, roll: 0.008 };
    case "udin1": return { pos: lerp3([-5.0, 1.6, 21.8], [-5.3, 1.58, 21.3], u), look: UDIN_HEAD, fov: 38, roll: 0.008 };
    case "rakaW1": return { pos: lerp3([-8.9, 1.65, 17.9], [-8.6, 1.62, 18.3], u), look: RAKA_HEAD, fov: 38, roll: 0.008 };
    case "udin2": return { pos: lerp3([-4.9, 1.35, 21.9], [-5.25, 1.42, 21.2], u), look: UDIN_HEAD, fov: 36, roll: 0.01 };
    case "rakaW2": return { pos: lerp3([-8.7, 1.6, 18.2], [-8.45, 1.58, 18.55], u), look: RAKA_HEAD, fov: 36, roll: 0.008 };
    case "udin3": return { pos: lerp3([-4.7, 1.7, 22.3], [-5.35, 1.6, 21.1], u), look: [-7.35, 1.4, 19.6], fov: 40, roll: 0.008 };
    case "house2": return { pos: lerp3([4.6, 1.7, -28.0], [4.9, 1.62, -24.8], u), look: [7.5, 2.3, -16.2], fov: 40, roll: 0.008 };
    case "rakaW3": return { pos: lerp3([-8.6, 1.6, 18.3], [-8.4, 1.58, 18.6], u), look: RAKA_HEAD, fov: 36, roll: 0.008 };
    case "udin4": return { pos: lerp3([-5.35, 1.58, 21.15], [-5.6, 1.57, 20.9], u), look: UDIN_HEAD, fov: 34, roll: 0.006 };
    case "pulang": {
      const wide: Cam = { pos: [2.2, 2.2, 28.2], look: [-6.6, 1.1, 20.3], fov: 44, roll: 0.008 };
      const bp = pulangPath(ur);
      const track: Cam = { pos: [bp[0] + 5.5, 2.1, bp[2] + 5.5], look: [bp[0], 1.0, bp[2]], fov: 42, roll: 0.012 };
      const k = smooth((ur - 0.3) / 0.18);
      return { pos: lerp3(wide.pos, track.pos, k), look: lerp3(wide.look, track.look, k), fov: wide.fov + (track.fov - wide.fov) * k, roll: 0.01 };
    }
    case "order": { const bz = orderZ(u); return { pos: [-6.2, 2.0, bz + 6.0], look: [1.2, 1.05, bz - 0.4], fov: 42, roll: 0.015 }; }
    case "titik": {
      const bz = titikZ(ur);
      const track: Cam = { pos: [-6.2, 2.0, bz + 6.0], look: [1.2, 1.05, bz - 0.4], fov: 42, roll: 0.015 };
      const end: Cam = { pos: [-2.5, 1.7, -13.8], look: [6.8, 1.7, -13.2], fov: 40, roll: 0.01 };
      const k = smooth((ur - 0.45) / 0.4);
      return { pos: lerp3(track.pos, end.pos, k), look: lerp3(track.look, end.look, k), fov: 42 - 2 * k, roll: 0.012 };
    }
    case "rakaF": return { pos: lerp3([-1.6, 1.5, -8.6], [-1.1, 1.45, -9.4], u), look: [1.6, 1.35, GATE_Z + 0.2], fov: 38, roll: 0.01 };
    case "pagar": return { pos: lerp3([-7.2, 2.6, -3.5], [-6.7, 2.45, -4.6], u), look: [3.5, 1.4, -14.5], fov: 42, roll: 0.008 };
    case "noni": {
      if (f < LAUGH_F) return { pos: lerp3([-6.7, 2.45, -4.6], [-5.6, 2.2, -6.5], u), look: [1.6, 1.2, GATE_Z], fov: 42, roll: 0.008 };
      const v = glide((f - LAUGH_F) / Math.max(1, s.b - LAUGH_F));
      return { pos: lerp3([4.6, 1.6, -13.2], [5.0, 1.62, -14.0], v), look: [7.5, 2.3, -16.2], fov: 40, roll: 0.006 };
    }
    case "card": return { pos: [4.9, 1.62, -24.8], look: [7.5, 2.3, -16.2], fov: 40, roll: 0 };
    // ---------------- Part 3 cameras (warung conversation: Raka SEATED; house flashbacks) ----------------
    case "p3warungW": return { pos: lerp3([0.8, 2.0, 29.2], [0.6, 1.9, 28.8], u), look: [-6.2, 1.05, 20.5], fov: 44, roll: 0.008 };
    case "p3raka1": return { pos: lerp3([0.8, 1.9, 29.0], [0.6, 1.8, 28.6], u), look: [-6.2, 1.15, 20.5], fov: 43, roll: 0.008 };
    case "p3udin1": return { pos: lerp3([-5.0, 1.6, 21.8], [-5.3, 1.58, 21.3], u), look: UDIN_HEAD, fov: 38, roll: 0.008 };
    case "p3houseN2": return { pos: lerp3([4.6, 1.7, -28.0], [4.9, 1.62, -24.8], u), look: [7.5, 2.3, -16.2], fov: 40, roll: 0.008 };
    case "p3udin2": return { pos: lerp3([-4.9, 1.35, 21.9], [-5.25, 1.42, 21.2], u), look: UDIN_HEAD, fov: 36, roll: 0.01 };
    case "p3kitchenN3": return { pos: lerp3([3.4, 1.25, -4.5], [4.6, 1.5, -9.5], u), look: lerp3([7.5, 3.0, -18], [7.5, 2.3, -16.2], u), fov: 40, roll: 0.008 };
    case "p3udin3": return { pos: lerp3([-4.7, 1.7, 22.3], [-5.35, 1.6, 21.1], u), look: [-7.35, 1.4, 19.6], fov: 40, roll: 0.008 };
    case "p3fireN4": return { pos: lerp3([-3.0, 3.2, -2.0], [-2.6, 2.9, -3.2], u), look: [7.5, 2.8, -16.8], fov: 44, roll: 0.008 };
    case "p3udin4": return { pos: lerp3([-5.0, 1.6, 21.8], [-5.3, 1.58, 21.3], u), look: UDIN_HEAD, fov: 37, roll: 0.006 };
    case "p3houseN5": return { pos: lerp3([-6.8, 2.5, -4.2], [-6.2, 2.3, -5.4], u), look: [3.2, 1.3, -14.2], fov: 42, roll: 0.008 };
    case "p3raka2": return { pos: lerp3([-2.9, 1.26, 23.2], [-2.7, 1.24, 22.9], u), look: [-5.35, 0.97, 20.9], fov: 36, roll: 0.008 };
    case "p3udin5": return { pos: lerp3([-4.8, 1.4, 22.0], [-5.15, 1.45, 21.3], u), look: UDIN_HEAD, fov: 37, roll: 0.01 };
    case "p3streetN6": return { pos: lerp3([-7.2, 2.6, -3.5], [-6.7, 2.45, -4.6], u), look: [3.5, 1.4, -14.5], fov: 42, roll: 0.008 };
    case "p3raka3": return { pos: lerp3([0.8, 1.6, 29.0], [0.6, 1.55, 28.6], u), look: [-6.2, 1.25, 20.5], fov: 43, roll: 0.008 };
    case "p3udin6": return { pos: lerp3([-5.1, 1.62, 21.7], [-5.4, 1.6, 21.2], u), look: UDIN_HEAD, fov: 38, roll: 0.008 };
    case "p3raka4": return { pos: lerp3([-2.6, 1.45, 24.6], [-2.4, 1.43, 24.2], u), look: [-4.8, 1.45, 20.9], fov: 37, roll: 0.008 };
    case "p3rideN7": {
      const wide: Cam = { pos: [2.2, 2.2, 28.2], look: [-6.6, 1.1, 20.3], fov: 44, roll: 0.008 };
      const bp = pulangPath(ur);
      const track: Cam = { pos: [bp[0] + 5.5, 2.1, bp[2] + 5.5], look: [bp[0], 1.0, bp[2]], fov: 42, roll: 0.012 };
      const k = smooth((ur - 0.3) / 0.18);
      return { pos: lerp3(wide.pos, track.pos, k), look: lerp3(wide.look, track.look, k), fov: wide.fov + (track.fov - wide.fov) * k, roll: 0.01 };
    }
    case "p3final": return { pos: lerp3([4.6, 1.7, -28.0], [4.85, 1.64, -25.6], u), look: [7.4, 2.3, -16.2], fov: 40, roll: 0.008 };
    // ---------------- Part 4 cameras (reuse proven Part 2/3 framings) ----------------
    case "p4gate": return { pos: lerp3([-6.8, 2.5, -4.2], [-6.2, 2.3, -5.4], u), look: [3.2, 1.3, -14.2], fov: 42, roll: 0.008 };
    case "p4call": return { pos: lerp3([-1.4, 1.5, -8.8], [-1.0, 1.45, -9.5], u), look: [1.6, 1.35, -12.6], fov: 38, roll: 0.01 };
    case "p4kitchen": return { pos: lerp3([3.4, 1.25, -4.5], [4.6, 1.5, -9.5], u), look: lerp3([7.5, 3.0, -18], [7.5, 2.3, -16.2], u), fov: 40, roll: 0.008 };
    case "p4voice1": return { pos: lerp3([4.9, 1.5, -10.8], [5.3, 1.55, -12.6], u), look: [7.44, 2.45, -16.2], fov: 38, roll: 0.008 };
    case "p4face": return { pos: lerp3([-1.6, 1.5, -8.6], [-1.1, 1.45, -9.4], u), look: [1.6, 1.35, GATE_Z + 0.2], fov: 38, roll: 0.01 };
    case "p4steps": return { pos: lerp3([3.1, 1.25, -9.2], [3.3, 1.22, -9.9], u), look: [6.6, 1.15, -13.4], fov: 40, roll: 0.01 };
    case "p4voice2": return { pos: lerp3([5.3, 1.55, -12.6], [5.6, 1.58, -13.8], u), look: [7.44, 2.45, -16.2], fov: 36, roll: 0.006 };
    case "p4face2": return { pos: lerp3([-1.8, 1.5, -9.0], [-1.5, 1.47, -9.7], u), look: [1.6, 1.35, -12.6], fov: 38, roll: 0.01 };
    case "p4fade": return { pos: lerp3([4.6, 1.7, -28.0], [4.85, 1.64, -25.6], u), look: [7.4, 2.3, -16.2], fov: 40, roll: 0.008 };
    case "p4thanks": return { pos: lerp3([5.0, 1.65, -25.5], [5.2, 1.6, -23.0], u), look: [7.44, 2.4, -16.2], fov: 38, roll: 0.008 };
    case "p4street": return { pos: lerp3([-7.2, 2.6, -3.5], [-6.7, 2.45, -4.6], u), look: [3.5, 1.4, -14.5], fov: 42, roll: 0.008 };
    case "p4udin": return { pos: lerp3([-4.6, 1.45, 22.6], [-4.9, 1.45, 22.0], u), look: [-7.35, 1.35, 19.6], fov: 42, roll: 0.008 };
    case "p4raka": return { pos: lerp3([0.8, 1.9, 29.0], [0.6, 1.8, 28.6], u), look: [-6.2, 1.15, 20.5], fov: 43, roll: 0.008 };
    case "p4house": return { pos: lerp3([4.6, 1.7, -28.0], [4.9, 1.62, -24.8], u), look: [7.5, 2.3, -16.2], fov: 40, roll: 0.008 };
    // ---------------- Part 2 cameras (gate at GATE_Z, bike [1.6,0,-12.8], kitchen [7.44,2.45,-16.2]) ----------------
    case "p2gate": return { pos: lerp3([-6.8, 2.5, -4.2], [-6.2, 2.3, -5.4], u), look: [3.2, 1.3, -14.2], fov: 42, roll: 0.008 };
    case "p2call": return { pos: lerp3([-1.4, 1.5, -8.8], [-1.0, 1.45, -9.5], u), look: [1.6, 1.35, -12.6], fov: 38, roll: 0.01 };
    case "p2phone": return { pos: lerp3([-6.2, 2.0, -6.5], [-5.8, 1.95, -7.5], u), look: [1.4, 1.1, -12.6], fov: 42, roll: 0.012 };
    case "p2face": return { pos: lerp3([4.6, 1.5, -14.6], [4.2, 1.45, -14.0], u), look: [1.6, 1.32, -12.7], fov: 36, roll: 0.01 };
    case "p2kitchen": return { pos: lerp3([3.4, 1.25, -4.5], [4.6, 1.5, -9.5], u), look: lerp3([7.5, 3.0, -18], [7.5, 2.3, -16.2], u), fov: 40, roll: 0.008 };
    case "p2hum": return { pos: lerp3([4.6, 1.7, -28.0], [4.9, 1.62, -24.8], u), look: [7.5, 2.3, -16.2], fov: 40, roll: 0.008 };
    case "p2window": return { pos: lerp3([-3.0, 3.2, -2.0], [-2.6, 2.9, -3.2], u), look: [7.5, 2.8, -16.8], fov: 44, roll: 0.008 };
    case "p2call2": return { pos: lerp3([-2.2, 1.55, -16.8], [-1.9, 1.5, -16.0], u), look: [1.6, 1.35, -12.7], fov: 38, roll: 0.01 };
    case "p2silence": return { pos: lerp3([-1.0, 1.45, -9.5], [-0.85, 1.44, -9.75], u), look: [1.6, 1.35, -12.6], fov: 37, roll: 0.008 };
    case "p2voice1": return { pos: lerp3([4.9, 1.5, -10.8], [5.3, 1.55, -12.6], u), look: [7.44, 2.45, -16.2], fov: 38, roll: 0.008 };
    case "p2face2": return { pos: lerp3([4.4, 1.52, -11.2], [4.15, 1.47, -11.7], u), look: [1.6, 1.33, -12.7], fov: 35, roll: 0.01 };
    case "p2name": return { pos: lerp3([5.3, 1.55, -12.6], [5.6, 1.58, -13.8], u), look: [7.44, 2.45, -16.2], fov: 36, roll: 0.006 };
    case "p2wide2": return { pos: lerp3([-7.2, 2.6, -3.5], [-6.7, 2.45, -4.6], u), look: [3.5, 1.4, -14.5], fov: 42, roll: 0.008 };
    case "p2call3": return { pos: lerp3([-1.8, 1.5, -9.0], [-1.5, 1.47, -9.7], u), look: [1.6, 1.35, -12.6], fov: 38, roll: 0.01 };
    case "p2voice2": return { pos: lerp3([5.0, 1.65, -25.5], [5.2, 1.6, -23.0], u), look: [7.44, 2.4, -16.2], fov: 38, roll: 0.008 };
    case "p2fence": {
      const jit = Math.sin(f * 2.2) * 0.008 * smooth((ur - 0.3) / 0.2) * (1 - smooth((ur - 0.8) / 0.15));
      const p = lerp3([3.1, 1.25, -9.2], [3.3, 1.22, -9.9], u);
      return { pos: [p[0] + jit, p[1], p[2]], look: [6.6, 1.15, -13.4], fov: 40, roll: 0.01 };
    }
    case "p2back": return { pos: lerp3([-2.6, 1.6, -7.6], [-2.2, 1.55, -8.4], u), look: [1.6, 1.3, -12.6], fov: 40, roll: 0.01 };
    case "p2voice3": return { pos: lerp3([5.6, 1.58, -13.8], [5.75, 1.6, -14.6], u), look: [7.44, 2.45, -16.2], fov: 35, roll: 0.006 };
    case "p2bike": return { pos: lerp3([-1.9, 1.6, -16.9], [-1.6, 1.55, -16.2], u), look: [1.6, 1.25, -12.9], fov: 40, roll: 0.01 };
    case "p2cancel": return { pos: lerp3([-6.0, 2.0, -6.8], [-5.7, 1.95, -7.6], u), look: [1.4, 1.1, -12.6], fov: 42, roll: 0.012 };
    case "p2final": return { pos: lerp3([-0.9, 1.48, -9.3], [0.6, 1.45, -10.6], u), look: [1.6, 1.34, -12.6], fov: 37, roll: 0.008 };
    default: return { pos: [-6, 2, 0], look: [0, 1, -10], fov: 42, roll: 0 };
  }
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const riderHead = (f: number): V3 => { const b = bikeAt(f); return [b[0], 1.35, b[2]]; };
export const DOF: Dof[] = [{ f: 0, cInf: 12, focus: (f) => riderHead(f) }];
export const dofAt = (f: number) => {
  const s = shotAt(f);
  const close = ["bau1", "bau2", "udin1", "udin2", "udin4", "rakaW1", "rakaW2", "rakaW3", "rakaF",
    "p2call", "p2face", "p2call2", "p2silence", "p2face2", "p2call3", "p2back", "p2final", "p2bike",
    "p3raka1", "p3raka2", "p3raka3", "p3raka4", "p3udin1", "p3udin2", "p3udin3", "p3udin4", "p3udin5", "p3udin6", "p4call", "p4face", "p4face2", "p4udin", "p4raka"].includes(s.kind);
  const cInf = close ? 10 : s.kind === "warungW" || s.kind === "estab" || s.kind === "p2gate" || s.kind === "p2wide2" || s.kind === "p2window" || s.kind === "p3warungW" ? 18 : 13;
  const focus = (ff: number): V3 => {
    switch (s.kind) {
      case "estab": return [7.5, 2.8, -17];
      case "house1": case "house2": return [7.5, 2.3, -16.2];
      case "p2kitchen": case "p2hum": case "p2voice1": case "p2name": case "p2voice2": case "p2voice3": return [7.44, 2.45, -16.2];
      case "p3houseN2": case "p3kitchenN3": case "p3final": case "p4kitchen": case "p4voice1": case "p4voice2": case "p4fade": case "p4thanks": case "p4house": return [7.44, 2.45, -16.2];
      case "p4steps": return [6.6, 1.15, -13.4];
      case "p4udin": return UDIN_HEAD;
      case "p4raka": return RAKA_HEAD_SEATED;
      case "p3fireN4": case "p3houseN5": case "p3streetN6": return [7.5, 2.8, -17];
      case "p3raka1": case "p3raka2": return RAKA_HEAD_SEATED;
      case "p3raka3": case "p3raka4": return RAKA_HEAD;
      case "p3udin1": case "p3udin2": case "p3udin3": case "p3udin4": case "p3udin5": case "p3udin6": return UDIN_HEAD;
      case "p3warungW": return [-6.35, 1.1, 20.0];
      case "p2window": case "p2gate": case "p2wide2": return [7.5, 2.8, -17];
      case "p2fence": return [6.6, 1.15, -13.4];
      case "udin1": case "udin2": case "udin3": case "udin4": return UDIN_HEAD;
      case "rakaW1": case "rakaW2": case "rakaW3": return RAKA_HEAD;
      case "warungW": return [-6.35, 1.1, 20.0];
      case "noni": return ff < LAUGH_F ? [1.6, 1.2, GATE_Z] : [7.5, 2.3, -16.2];
      case "titik": return (ff - s.a) / Math.max(1, s.b - s.a) > 0.6 ? [6.8, 1.7, -13.2] : riderHead(ff);
      default: return riderHead(ff);
    }
  };
  return { cInf, focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

// ---------------- foreground framing (none) ----------------
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
