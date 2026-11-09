import { registerRoot, Composition } from "remotion"
import { Demo } from "./Demo"
import { FPS, loadDemo, type DemoProps } from "./data"

const empty: DemoProps = { introFrames: 30, scenes: [], outroFrom: 30, outroFrames: 30, total: 60, voices: [], modes: [{ at: 0, mode: "intro" }] }

registerRoot(() => (
  <Composition
    id="Demo"
    component={Demo}
    durationInFrames={60}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={empty}
    calculateMetadata={async () => {
      const props = await loadDemo()
      return { durationInFrames: props.total, props }
    }}
  />
))
