import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { RefReel } from "./RefReel";
import { V3 } from "./V3";
import { V4 } from "./V4";
import { V5 } from "./V5";
import { Pro } from "./Pro";
import { Ref3, HookCard } from "./Ref3";
import dpro from "./data_pro.json";
import d3 from "./data_r3.json";
import data from "./data.json";
import data2 from "./data2.json";
import data3 from "./data3.json";
import data4 from "./data4.json";
import data5 from "./data5.json";
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Uysot" component={Reel} durationInFrames={Math.round(data.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotRef" component={RefReel} durationInFrames={Math.round(data2.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotV3" component={V3} durationInFrames={Math.round(data3.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotV4" component={V4} durationInFrames={Math.round(data4.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotV5" component={V5} durationInFrames={Math.round(data5.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotP1" component={Pro} defaultProps={{ pkg: 1 }} durationInFrames={Math.round(dpro.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotP2" component={Pro} defaultProps={{ pkg: 2 }} durationInFrames={Math.round(dpro.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotP3" component={Pro} defaultProps={{ pkg: 3 }} durationInFrames={Math.round(dpro.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="UysotR3" component={Ref3} durationInFrames={Math.round(d3.total * 30)} fps={30} width={1080} height={1920} />
<Composition id="HookPng" component={HookCard} width={1080} height={1920} fps={30} durationInFrames={120} />
</>);
