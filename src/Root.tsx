import React from "react";
import { Composition } from "remotion";
import { KentangShort, KENTANG_FRAMES } from "./videos/kentang/Kentang";

export const Root: React.FC = () => (
  <Composition
    id="KentangNight"
    component={KentangShort}
    durationInFrames={KENTANG_FRAMES}
    fps={24}
    width={540}
    height={960}
  />
);
