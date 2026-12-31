import React from "react";
import { Composition } from "remotion";
import { Test } from "./videos/test/Test";
import { Notch, NOTCH_FRAMES } from "./videos/notch/Notch";
import { Tix, TIX_FRAMES } from "./videos/tix/Tix";
import { Moves, MOVES_FRAMES } from "./videos/test/Moves";
import { Office } from "./videos/test/Office";
import { Fifa, FIFA_FRAMES } from "./videos/fifa/Fifa";
import { Roblox, ROBLOX_FRAMES } from "./videos/roblox/Roblox";
import { Ghast, GHAST_FRAMES } from "./videos/ghast/Ghast";
import { Roblox2, ROBLOX2_FRAMES } from "./videos/roblox2/Roblox2";
import { Ut, UT_FRAMES } from "./videos/ut/Ut";
import { Herobrine, HEROBRINE_FRAMES } from "./videos/herobrine/Herobrine";
import { Fist, FIST_FRAMES } from "./videos/fist/Fist";
import { CatVideo, CAT_FRAMES } from "./videos/cat/Cat";
import { Birds, BIRDS_FRAMES } from "./videos/birds/Birds";
import { Ps, PS_FRAMES } from "./videos/ps/Ps";
import { Tetris, TETRIS_FRAMES } from "./videos/tetris/Tetris";
import { Clyde, CLYDE_FRAMES } from "./videos/clyde/Clyde";
import { Flappy, FLAPPY_FRAMES } from "./videos/flappy/Flappy";
export const Root: React.FC = () => (<>
  <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Office" component={Office} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Moves" component={Moves} durationInFrames={MOVES_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Tix" component={Tix} durationInFrames={TIX_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Notch" component={Notch} durationInFrames={NOTCH_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Fifa" component={Fifa} durationInFrames={FIFA_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Roblox" component={Roblox} durationInFrames={ROBLOX_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Ghast" component={Ghast} durationInFrames={GHAST_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Herobrine" component={Herobrine} durationInFrames={HEROBRINE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Ut" component={Ut} durationInFrames={UT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Fist" component={Fist} durationInFrames={FIST_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Roblox2" component={Roblox2} durationInFrames={ROBLOX2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Birds" component={Birds} durationInFrames={BIRDS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Ps" component={Ps} durationInFrames={PS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Tetris" component={Tetris} durationInFrames={TETRIS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Clyde" component={Clyde} durationInFrames={CLYDE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Flappy" component={Flappy} durationInFrames={FLAPPY_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Cat" component={CatVideo} durationInFrames={CAT_FRAMES} fps={30} width={1080} height={1920} />
</>);
