import { Composition } from "remotion";
import { Reel } from "./Reel";
import data from "./data.json";

export const MyComposition = () => {
  return (
    <Composition
      id="XitoyReel"
      component={Reel}
      durationInFrames={Math.ceil(data.total * 30)}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
