import { Composition } from "remotion";
import { YunusShort } from "./Video";
import { DURATION_S } from "./script";
import { FPS, H, W } from "./kit";

export const RemotionRoot: React.FC = () => (
  <Composition id="YunusShort" component={YunusShort} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={W} height={H} />
);
