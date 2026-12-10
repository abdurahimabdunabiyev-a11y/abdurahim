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
import data from "./data.json";
import dp from "./data_p.json";
export const MyComposition = () => (
  <>
    <Composition id="A0163D" component={Ref4} durationInFrames={Math.ceil(dc.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163C" component={Alimov3} durationInFrames={Math.ceil(dc.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163B" component={Alimov2} durationInFrames={Math.ceil(db.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163A" component={Alimov} durationInFrames={Math.ceil(da.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163P" component={Premium} durationInFrames={Math.ceil(dp.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163" component={Reel} durationInFrames={Math.ceil(data.total * 30)} fps={30} width={1080} height={1920} />
  </>
);
