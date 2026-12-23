// LAMPOR Part 1 "Angin dari Selatan" composition: same post chain as Rumah Kentang —
//   InkPass -> lens blur pre + main -> bloom (emissive only) -> NEUTRAL tone map -> grade, MSAA 4.
// 2D overlays: intro/outro fades and the BERSAMBUNG end card only (no phone UI in Lampor).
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
import { TOTAL, SHOTS, layersAt, dofAt, FPS, smooth, CARD_START_F } from "./story";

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

// ---------------- fades + end card ----------------
const FadeAndCard: React.FC<{ f: number }> = ({ f }) => {
  const cardShot = SHOTS[SHOTS.length - 1];
  // fade to black just before the card (LAYOUT.card_start when the planner sets it,
  // otherwise the card shot boundary), hold the card, fade out at the very end.
  const fadeStart = CARD_START_F > 0 && CARD_START_F < cardShot.a ? CARD_START_F : cardShot.a - Math.round(0.9 * FPS);
  const fadeToCard = smooth((f - fadeStart) / (0.9 * FPS));
  const inCard = f >= cardShot.a;
  const cardIn = inCard ? smooth((f - cardShot.a) / (0.5 * FPS)) : 0;
  const outro = smooth((f - (TOTAL - Math.round(0.6 * FPS))) / (0.6 * FPS));
  const black = Math.max(fadeToCard, inCard ? 1 : 0);
  const intro = 1 - smooth(f / (0.5 * FPS));
  return (
    <>
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      {intro > 0 && <AbsoluteFill style={{ background: "#000000", opacity: intro }} />}
      {inCard && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: cardIn * (1 - outro) }}>
          <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", color: "#e8e2d4", fontSize: 44, letterSpacing: 6, fontWeight: "bold", textAlign: "center" }}>BERSAMBUNG</div>
          <div style={{ width: 72, height: 2, background: "#6e6250", marginTop: 34 }} />
          <div style={{ fontFamily: "DejaVu Sans, sans-serif", color: "#9a8f7a", fontSize: 25, marginTop: 30, letterSpacing: 3, textAlign: "center" }}>LAMPOR — PART 1</div>
          <div style={{ fontFamily: "DejaVu Sans, sans-serif", color: "#5d5648", fontSize: 19, marginTop: 16, letterSpacing: 2, textAlign: "center" }}>MALAM TERARSIP</div>
        </AbsoluteFill>
      )}
    </>
  );
};

export const KentangShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0a0f1e" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      <FadeAndCard f={f} />
    </AbsoluteFill>
  );
};
