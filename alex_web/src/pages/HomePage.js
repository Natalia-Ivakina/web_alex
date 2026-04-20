import MainTemplate from "../components/MainTemplate";
import TVNoise from "../effects/TVNoise";
import Scanlines from "../effects/Scanlines";
import CRTPhosphor from "../effects/CRTPhosphor.jsx";
import Grain from "../effects/Grain";
import ScreenGlow from "../effects/ScreenGlow.jsx";
import CRTBarrelFake from "../effects/CRTBarrel.jsx";
import CRTPowerWrapper from "../effects/CRTPowerWrapper.jsx";
import "../styles/Home.css";

const HomePage = () => {
  return (
    <>
      <div style={{ position: "relative", minHeight: "100vh" }}>

      <CRTPowerWrapper>
        <TVNoise style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -1 }} />
        <Scanlines style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -1 }} />
        <Grain style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -1 }} />
        <CRTPhosphor style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -1, mixBlendMode: "hue" }} />
        <ScreenGlow />
        <CRTBarrelFake />
      </CRTPowerWrapper>

      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", zIndex: 10 }}>
        <MainTemplate apiType="home" />
      </div>

    </div>
    </>
  );
};

export default HomePage;
