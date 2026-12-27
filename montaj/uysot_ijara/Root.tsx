import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { RefReel } from "./RefReel";
import data from "./data.json";
import data2 from "./data2.json";
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Uysot" component={Reel} durationInFrames={Math.round(data.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotRef" component={RefReel} durationInFrames={Math.round(data2.total * 30)} fps={30} width={1080} height={1920} />
</>);
