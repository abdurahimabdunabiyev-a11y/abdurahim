import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import data from "./data.json";
export const RemotionRoot: React.FC = () => (
  <Composition id="Uysot" component={Reel} durationInFrames={Math.round(data.total * 30)} fps={30} width={1080} height={1920} />
);
