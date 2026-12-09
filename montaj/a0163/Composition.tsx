import { Composition } from "remotion";
import { Reel } from "./Reel";
import { Premium } from "./Premium";
import { Alimov } from "./Alimov";
import da from "./data_a.json";
import data from "./data.json";
import dp from "./data_p.json";
export const MyComposition = () => (
  <>
    <Composition id="A0163A" component={Alimov} durationInFrames={Math.ceil(da.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163P" component={Premium} durationInFrames={Math.ceil(dp.total * 30)} fps={30} width={1080} height={1920} />
    <Composition id="A0163" component={Reel} durationInFrames={Math.ceil(data.total * 30)} fps={30} width={1080} height={1920} />
  </>
);
