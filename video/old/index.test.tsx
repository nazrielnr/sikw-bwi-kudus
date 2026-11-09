import React from "react"
import { registerRoot, Composition } from "remotion"
import { Demo } from "./Composition"
import { BrowserFrame } from "./BrowserFrame"
import { DashboardMock, LoginMock } from "./mocks"

registerRoot(() => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={10420} fps={30} width={1920} height={1080} />
    <Composition
      id="TestBrowser"
      component={() => (
        <BrowserFrame>
          <DashboardMock />
        </BrowserFrame>
      )}
      durationInFrames={30}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition id="TestMock" component={LoginMock} durationInFrames={30} fps={30} width={1920} height={1080} />
  </>
))
