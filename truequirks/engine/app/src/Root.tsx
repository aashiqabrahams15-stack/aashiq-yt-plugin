import React from "react";
import { Composition } from "remotion";
import { Test } from "./videos/test/Test";
import { Office } from "./videos/test/Office";
export const Root: React.FC = () => (<>
  <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Office" component={Office} durationInFrames={90} fps={30} width={1080} height={1920} />
</>);
