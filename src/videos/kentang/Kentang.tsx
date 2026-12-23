// "Rumah Kentang" Part 1 composition: same post chain as the bridge short —
//   InkPass -> lens blur pre + main -> bloom (emissive only) -> NEUTRAL tone map -> grade, MSAA 4.
// Plus 2D overlays: the ojol app phone UI (order night), fades, and the BERSAMBUNG end card.
// No async assets: the whole world is procedural (canvas textures), so no delayRender kit wait.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt, shotAt, FPS, clamp01, smooth } from "./story";
import { LAYOUT, PLAN } from "./plandata";

export const KENTANG_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: false, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((960 * w) / Math.max(h, 1)), 960);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const EMPTY_KIT: Kit = {};

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(EMPTY_KIT), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.night, GRADE_STRENGTH.night),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }),
  }), [camera, scene]);
  // Guard: during the noni->card crossfade two ShotViews mount/unmount in quick
  // succession; on some pages fx.ink is torn down before dispose exists, which
  // threw "fx.ink.dispose is not a function" and killed the card chunk 0 render
  // twice (2026-12-04). Cleanup is best-effort; a missing dispose must not crash
  // the render. Safe: render output is unaffected (dispose only frees GPU targets).
  useEffect(() => () => fx.ink?.dispose?.(), [fx]);
  const post = useMemo(() => {
    const kids: React.JSX.Element[] = [];
    if (on.ink) kids.push(<primitive key="ink" object={fx.ink} dispose={null} />);
    if (on.lens && on.pre) kids.push(<primitive key="pre" object={fx.lens.pre} dispose={null} />);
    if (on.lens) kids.push(<primitive key="lens" object={fx.lens.main} dispose={null} />);
    if (on.bloom) kids.push(<primitive key="bloom" object={fx.bloom} dispose={null} />);
    kids.push(<primitive key="tone" object={fx.tone} dispose={null} />);
    if (on.grade) kids.push(<primitive key="grade" object={fx.grade} dispose={null} />);
    if (on.grain) kids.push(<primitive key="grain" object={fx.grain} dispose={null} />);
    return <EffectComposer multisampling={2}>{kids}</EffectComposer>;
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas width={width} height={height} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner id={id} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------------- phone overlay (ojol app) ----------------
const T = (name: string) => LAYOUT.takes.find((t) => t.take === name)!;
const LAUGH_F = Math.round(LAYOUT.laugh.start * FPS);
// Part 3 has NO phone shots (Raka talks to Pak Udin in person) — the overlay
// below only activates for p2phone/p2cancel kinds, which never occur here.
// CXL_F is computed defensively: Part 3 has no N9 take.
const N9_TAKE = (LAYOUT.takes as readonly {take:string;start:number;end:number}[]).find((t) => t.take === "N9");
const CXL_F = N9_TAKE ? Math.round((N9_TAKE.start + (N9_TAKE.end - N9_TAKE.start) * 0.45) * FPS) : -1;

const PhoneOverlay: React.FC<{ f: number }> = ({ f }) => {
  const kind = shotAt(f).kind;
  // Part 2 windows: p2phone = pickup state (passenger point inside the house,
  // "penumpang menunggu"); p2cancel = the same phone, then the passenger cancels.
  let vis = 0, mode: "pickup" | "cancel" | null = null;
  if (kind === "p2phone") { const s = shotAt(f); vis = smooth((f - s.a) / 10); mode = "pickup"; }
  else if (kind === "p2cancel") { vis = 1; mode = "cancel"; }
  if (!mode || vis <= 0.01) return null;
  const buzzing = mode === "cancel" && f >= CXL_F && f < CXL_F + 22;
  const cancelled = mode === "cancel" && f >= CXL_F + 22;
  const shake = buzzing ? Math.sin(f * 2.4) * 5 : 0;
  const w = 620, h = 1085;
  const S = 1;
  // Phone framing rule (bal 2026-12-04, standing rule for ALL parts): every phone
  // display sits FULLY inside the 540x960 canvas — no clipping on any side.
  // Big phone: scale 0.71 -> 440x770 at left:50 / top:90, margin >= 34 px on
  // every side, 1,2 deg tilt kept. (Verified fix, identical to Part 1 v2.)
  return (
    <AbsoluteFill style={{ opacity: vis }}>
      <div style={{
        position: "absolute", width: w, height: h, left: 50, top: 90,
        transform: `translateX(${shake}px) rotate(1.2deg) scale(0.71)`,
        transformOrigin: "top left",
        background: "#101318", borderRadius: 54, border: "10px solid #2c313a",
        boxShadow: "0 30px 80px rgba(0,0,0,0.65)", overflow: "hidden",
        fontFamily: "DejaVu Sans, sans-serif", color: "#e8ecf1",
      }}>
        {/* app header */}
        <div style={{ background: "#1f9d4d", padding: `${26 * S}px ${34 * S}px`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 40 * S, fontWeight: "bold", whiteSpace: "nowrap" }}>Raka&nbsp;&nbsp;•&nbsp;&nbsp;4.9 ★</div>
          <div style={{ fontSize: 30 * S, opacity: 0.9, whiteSpace: "nowrap" }}>● Online</div>
        </div>
        {/* map area */}
        <div style={{ position: "relative", height: h * 0.46, background: "linear-gradient(160deg, #182233 0%, #101725 60%, #0c1220 100%)" }}>
          <div style={{ position: "absolute", left: "12%", top: "30%", width: "86%", height: 10, background: "#26334d", transform: "rotate(-14deg)", borderRadius: 5 }} />
          <div style={{ position: "absolute", left: "30%", top: "-6%", width: 10, height: "112%", background: "#212d47", transform: "rotate(9deg)", borderRadius: 5 }} />
          <div style={{ position: "absolute", left: "55%", top: "8%", width: 10, height: "96%", background: "#1d2942", transform: "rotate(-4deg)", borderRadius: 5 }} />
          {/* driver dot */}
          <div style={{ position: "absolute", left: "38%", top: "58%", width: 26, height: 26, borderRadius: "50%", background: "#39c2ff", border: "5px solid #dff4ff" }} />
          {/* pickup pin (inside the empty house) — greys out when cancelled */}
          <div style={{ position: "absolute", left: "63%", top: "26%", width: 44, height: 44, borderRadius: "50% 50% 50% 0", background: cancelled ? "#5f7089" : "#f2a541", transform: "rotate(-45deg)", border: `4px solid ${cancelled ? "#39445a" : "#ffe1ae"}` }} />
          {!cancelled && <div style={{ position: "absolute", left: "60.5%", top: "21%", width: 76, height: 76, borderRadius: "50%", border: "3px solid rgba(242,165,65,0.5)" }} />}
          <div style={{ position: "absolute", left: 30, bottom: 22, fontSize: 27 * S, color: "#8fa3c4", whiteSpace: "nowrap" }}>Bandung — malam, 00.1{(f / (FPS * 60)) % 10 < 5 ? "2" : "4"}</div>
        </div>
        {/* order card */}
        <div style={{ padding: `${28 * S}px ${34 * S}px` }}>
          {buzzing ? (
            <div style={{ fontSize: 36 * S, color: "#9fb0c9", textAlign: "center", marginTop: 60 * S }}>Ponsel bergetar…</div>
          ) : cancelled ? (
            <>
              <div style={{ fontSize: 32 * S, letterSpacing: 3, color: "#e5484d", fontWeight: "bold", whiteSpace: "nowrap" }}>ORDER DIBATALKAN</div>
              <div style={{ fontSize: 31 * S, color: "#9fb0c9", marginTop: 12 * S }}>Dibatalkan oleh penumpang — baru saja</div>
              <div style={{ fontSize: 40 * S, fontWeight: "bold", marginTop: 16 * S, lineHeight: 1.25, color: "#8b95a5" }}>Jl. Aceh, Bandung</div>
              <div style={{ borderTop: "2px solid #262d38", marginTop: 26 * S, paddingTop: 22 * S, fontSize: 34 * S, color: "#8b95a5" }}>
                Penumpang:&nbsp;&nbsp;<span style={{ fontWeight: "bold" }}>Noni</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 26 * S, letterSpacing: 1.5, color: "#f2a541", fontWeight: "bold", whiteSpace: "nowrap" }}>JEMPUT — PENUMPANG MENUNGGU</div>
              <div style={{ fontSize: 44 * S, fontWeight: "bold", marginTop: 14 * S, lineHeight: 1.25 }}>Jl. Aceh, Bandung</div>
              <div style={{ fontSize: 31 * S, color: "#9fb0c9", marginTop: 8 * S }}>Titik jemput: di dalam rumah kosong itu</div>
              <div style={{ borderTop: "2px solid #262d38", marginTop: 26 * S, paddingTop: 22 * S, fontSize: 34 * S }}>
                Penumpang:&nbsp;&nbsp;<span style={{ fontWeight: "bold", color: "#ffffff", fontSize: 46 * S }}>Noni</span>
              </div>
              <div style={{ marginTop: 26, background: "#233046", borderRadius: 18, textAlign: "center", padding: "16px 0", fontSize: 30, fontWeight: "bold", color: "#9fb0c9" }}>MENUNGGU DI TITIK JEMPUT</div>
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- fades + end card ----------------
const FadeAndCard: React.FC<{ f: number }> = ({ f }) => {
  const cardShot = SHOTS[SHOTS.length - 1];
  // Part 3: fade to the card after NON1's line ("...kentangnya matang.") dies out
  const non1EndF = Math.round(T("N6").end * FPS);
  const fadeToCard = smooth((f - (non1EndF + Math.round(0.7 * FPS))) / (0.9 * FPS));
  const inCard = f >= cardShot.a;
  const cardIn = inCard ? smooth((f - cardShot.a) / (0.5 * FPS)) : 0;
  const black = Math.max(fadeToCard, inCard ? 1 : 0);
  const intro = 1 - smooth(f / (0.5 * FPS));
  return (
    <>
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      {intro > 0 && <AbsoluteFill style={{ background: "#000000", opacity: intro }} />}
      {inCard && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: cardIn }}>
          <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", color: "#e8e2d4", fontSize: 46, letterSpacing: 5, fontWeight: "bold" }}>TAMAT</div>
          <div style={{ fontFamily: "DejaVu Sans, sans-serif", color: "#7d7466", fontSize: 26, marginTop: 30, letterSpacing: 2 }}>RUMAH KENTANG — PART 4</div>
        </AbsoluteFill>
      )}
    </>
  );
};

export const KentangShort: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#0a0f1e" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <PhoneOverlay f={f} />
      <FadeAndCard f={f} />
    </AbsoluteFill>
  );
};
