import { Composition } from "remotion";
import { Reel } from "./Reel";
import data from "./data.json";
export const MyComposition = () => (
  <Composition id="A0163" component={Reel} durationInFrames={Math.ceil(data.total * 30)} fps={30} width={1080} height={1920} />
);
