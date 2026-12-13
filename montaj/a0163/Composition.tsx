import { Composition } from "remotion";
import { Reel } from "./Reel";
import { Premium } from "./Premium";
import { Alimov } from "./Alimov";
import da from "./data_a.json";
import { Alimov2 } from "./Alimov2";
import db from "./data_b.json";
import { Alimov3 } from "./Alimov3";
import dc from "./data_c.json";
import { Ref4 } from "./Ref4";
import { V5A, V5B } from "./RefV";
import d5a from "./data_v5a.json";
import d5b from "./data_v5b.json";
import data from "./data.json";
import dp from "./data_p.json";
export const MyComposition = () => (
  <>
    <Composition id="V5A" component={V5A} durationInFrames={Math.ceil(d5a.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="V5B" component={V5B} durationInFrames={Math.ceil(d5b.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163D" component={Ref4} durationInFrames={Math.ceil(dc.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163C" component={Alimov3} durationInFrames={Math.ceil(dc.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163B" component={Alimov2} durationInFrames={Math.ceil(db.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163A" component={Alimov} durationInFrames={Math.ceil(da.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163P" component={Premium} durationInFrames={Math.ceil(dp.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163" component={Reel} durationInFrames={Math.ceil(data.total * 30)} fps={30} width={1080} height={1920} />
  </>
);
