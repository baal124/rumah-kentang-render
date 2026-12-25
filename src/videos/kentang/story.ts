// LAMPOR Part 1 "Angin dari Selatan" — story/cameras driven by plandata PLAN.shots.
// Shot ids (final, in order): s01_desa, s02_keranda_jauh, s03_panggil, s04_sari_main,
// s05_pulang, s06_warsi, s07_angin, s08_darma_tanya, s09_warsi_jawab, s10_darma_siapa,
// s11_warsi_keranda, s12_tidur_lantai, s13_kentongan_berhenti, s14_bisik, s15_genting,
// s16_sari_bisik, s17_darma_bisik, s18_rombo_muter, s19_ketukan, s20_ibu, s21_sari_ibu,
// s22_kaki, card. No frame numbers are hardcoded: everything keys off PLAN.shots and
// LAYOUT (takes / laugh = hening-ketukan segment / glows = celah-pintu light / card_start).
// Light: senja (golden) for s03-s07, night everywhere else (prolog s01-s02 is night).
// Framing rule (bal QA): faces/important objects stay out of the bottom ~18% (karaoke
// captions) and out of the top-right corner (watermark) — cameras look slightly low so
// subjects ride in the upper-middle of the frame.
import { LAYOUT, PLAN } from "./plandata";

export const FPS = 24;
export const TOTAL = PLAN.total_f;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// ---------------- bridge stubs (unused; kept so cast.ts/build.ts compile unchanged) ----------------
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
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
// Exterior: joglo hero house centred x=0, front wall z=-10.5, teritisan porch to z=-8.6.
// Dirt road runs +z from the yard gate; pos ronda right (x=6.9), beringin left (x=-8.8),
// sawah foreground both sides, Merapi far -z. Interior set is offset +60 x so the two
// sets never intersect: back wall z=-4.5 with the wooden door at x=58.6, tikar centre
// (60.7, 0, -0.6), empty dipan along the right wall.
export const HOUSE_C: V3 = [0, 0, -14];
export const PORCH: V3 = [0, 0, -9.3];            // teritisan standing spot (Darma)
export const YARD: V3 = [1.55, 0, -6.0];           // halaman where Sari plays
export const POS: V3 = [6.35, 0, -7.4];            // pos ronda centre
export const KENTONGAN: V3 = [5.85, 1.72, -6.55];  // hanging kentongan (left beam of pos)
export const BERINGIN: V3 = [-5.9, 0, -6.8];
export const IN = { ox: 60, doorX: 58.6, wallZ: -4.5, tikar: [60.7, 0, -0.6] as V3, dipan: [62.7, 0, -3.15] as V3 };
export const DOOR_HANDLE: V3 = [IN.doorX + 0.36, 1.05, IN.wallZ + 0.12];

// bikeAt is part of the old contract (dof fallback); Lampor has no bike — constant stub.
export const bikeAt = (_f: number): V3 => [0, 0, -6];

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "march" | "fall" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean; kind: string };
const GOLDEN = new Set(["s01_senja_kentongan","s02_warsi_perintah"]);
export const SHOTS: ShotDef[] = PLAN.shots.map((s, i) => ({
  id: i + 1, a: s.f0, b: s.f1,
  light: (GOLDEN.has(s.id) ? "golden" : "night") as Light,
  crowd: "none" as Crowd, tau: (t: number) => t, kind: s.id,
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
/** shot-local progress 0..1 (raw, un-eased) for staging in world.ts */
export const shotU = (f: number) => { const s = shotAt(f); return clamp01((f - s.a) / Math.max(1, s.b - s.a)); };

// ---------------- camera ----------------
// Vertical fov ~40: visible height at distance d is ~0.73*d, width ~0.41*d.
// Every look target sits BELOW the subject's face so faces ride upper-middle and the
// bottom ~18% stays caption space. Faces are kept centre/left, never top-right.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = glide((f - s.a) / Math.max(1, s.b - s.a));
  switch (s.kind) {
    case "s01_senja_kentongan": return { pos: lerp3([2.2,1.82,0.3],[2.5,1.76,-0.5],u), look: [6.35,1.08,-7.15], fov: 41, roll: 0.008 };
    case "s02_warsi_perintah": return { pos: lerp3([2.55,1.72,-0.5],[2.82,1.68,-1.25],u), look: [6.4,1.12,-7.1], fov: 40, roll: 0.008 };
    case "s03_tikar_bertiga": return { pos: lerp3([60.55,1.7,4.7],[60.5,1.64,4.05],u), look: [60.15,0.65,-2.2], fov: 50, roll: 0.007 };
    case "s04_sari_takut": return { pos: lerp3([60.7,1.66,5.2],[60.7,1.6,4.6],u), look: [60.7,0.6,-0.95], fov: 46, roll: 0.007 };
    case "s05_darma_janji": return { pos: lerp3([59.05,1.58,3.0],[59.3,1.54,2.35],u), look: [61.55,0.8,-1.1], fov: 40, roll: 0.007 };
    case "s06_riuh_mendekat": return { pos: lerp3([8.7,4.0,13.0],[8.3,3.85,11.8],u), look: [-0.8,2.8,-12.5], fov: 45, roll: 0.007 };
    case "s07_tali_putus": return { pos: lerp3([3.1,1.75,-1.2],[3.45,1.68,-2.0],u), look: [6.15,1.0,-7.0], fov: 38, roll: 0.008 };
    case "s08_warsi_diam": return { pos: lerp3([59.05,1.58,3.0],[59.3,1.54,2.35],u), look: [61.55,0.8,-1.1], fov: 40, roll: 0.007 };
    case "s09_langkah_genting": return { pos: lerp3([-2.7,2.55,5.8],[-2.35,2.7,4.7],u), look: [0.6,5.15,-13.5], fov: 42, roll: 0.008 };
    case "s10_atas_dipan": return { pos: lerp3([59.6,1.55,3.4],[59.85,1.5,2.7],u), look: [62.2,0.7,-2.6], fov: 44, roll: 0.006 };
    case "s11_darma_bisik": return { pos: lerp3([60.7,1.66,5.2],[60.7,1.6,4.6],u), look: [60.7,0.6,-0.95], fov: 46, roll: 0.007 };
    case "s12_warsi_nyari": return { pos: lerp3([59.05,1.58,3.0],[59.3,1.54,2.35],u), look: [61.55,0.8,-1.1], fov: 40, roll: 0.007 };
    case "s13_welwo_telinga": return { pos: lerp3([60.55,1.7,4.7],[60.5,1.64,4.05],u), look: [60.15,0.65,-2.2], fov: 50, roll: 0.007 };
    case "s14_darma_raba": return { pos: lerp3([60.7,1.66,5.2],[60.7,1.6,4.6],u), look: [60.7,0.6,-0.95], fov: 46, roll: 0.007 };
    case "s15_tikar_kosong": return { pos: lerp3([60.55,1.7,4.7],[60.5,1.64,4.05],u), look: [60.15,0.65,-2.2], fov: 50, roll: 0.007 };
    case "s16_warsi_larang": return { pos: lerp3([59.05,1.58,3.0],[59.3,1.54,2.35],u), look: [61.55,0.8,-1.1], fov: 40, roll: 0.007 };
    case "s17_darma_hilang": return { pos: lerp3([60.7,1.66,5.2],[60.7,1.6,4.6],u), look: [60.7,0.6,-0.95], fov: 46, roll: 0.007 };
    case "s18_keranda_berat": return { pos: lerp3([-3.4,3.1,2.6],[-2.9,3.25,1.4],u), look: [0.4,6.1,-13.8], fov: 40, roll: 0.006 };
    case "s19_warsi_cari": return { pos: lerp3([59.05,1.58,3.0],[59.3,1.54,2.35],u), look: [61.55,0.8,-1.1], fov: 40, roll: 0.007 };
    case "card": return { pos: [2.5,3.85,28.0], look: [-0.3,2.95,-13], fov: 48, roll: 0 };
    default: return { pos: [2.4,5.1,31.5], look: [-0.3,3.1,-13], fov: 50, roll: 0 };
  }
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 13, focus: () => [0, 1.4, -10] }];
const CLOSE = new Set(["s02_warsi_perintah","s05_darma_janji","s07_tali_putus","s08_warsi_diam","s12_warsi_nyari","s16_warsi_larang","s19_warsi_cari"]);
const WIDE = new Set(["s06_riuh_mendekat","card"]);
export const dofAt = (f: number) => {
  const s = shotAt(f);
  const cInf = CLOSE.has(s.kind) ? 10 : WIDE.has(s.kind) ? 18 : 13;
  const focus = (ff: number): V3 => camAt(s.id, ff).look;
  return { cInf, focus };
};
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

// ---------------- foreground framing (none) ----------------
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];

// LAYOUT.laugh = segmen hening/ketukan untuk Lampor (timing ketukan pintu di world.ts).
export const KNOCK_SEG = { startF: Math.round(LAYOUT.laugh.start * FPS), endF: Math.round(LAYOUT.laugh.end * FPS) };
export const CARD_START_F = Math.round(((LAYOUT as unknown as { card_start?: number }).card_start ?? 0) * FPS);
