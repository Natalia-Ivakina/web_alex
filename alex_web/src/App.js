import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ProjectsPage from "./pages/ProjectsPage";
//import NavBar from "./components/NavBar";
import NotFoundPage from "./pages/NotFoundPage";
import Footer from "./components/Footer";
import ContactPage from "./pages/ContactPage";
import AmvPage from "./pages/AmvPage";
import ShowreelsPage from "./pages/ShowreelsPage";
import LoginPage from "./pages/LoginPage";

import TVNoise from "./effects/TVNoise";
import Scanlines from "./effects/Scanlines";
import CRTPhosphor from "./effects/CRTPhosphor";
import Grain from "./effects/Grain";
import ScreenGlow from "./effects/ScreenGlow";
import CRTBarrelFake from "./effects/CRTBarrel";
import CRTPowerWrapper from "./effects/CRTPowerWrapper";

import useCanonical from './hooks/useCanonical';

const queryClient = new QueryClient();

function CanonicalUpdater() {
  useCanonical();
  return null;
}

function App() {
  return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <CRTBarrelFake/>
          <div >
            <CRTPowerWrapper>
              {/* effects */}
              <TVNoise style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: -1
              }}/>
              <Scanlines style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: -1
              }}/>
              <Grain style={{
                position: "fixed",
                inset: 0, width: "100%",
                height: "100%",
                zIndex: -1
              }}/>
              <CRTPhosphor
                  style={{
                    position: "fixed",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    zIndex: -1,
                    mixBlendMode: "hue"
                  }}/>
              <ScreenGlow/>
            </CRTPowerWrapper>


            {/* main */}
            <div style={{position: "absolute", top: 0, left: 0, width: "100%", zIndex: 10}}>
              <Routes>
                <Route path="/" element={<HomePage/>}/>
                <Route path="/about" element={<AboutPage/>}/>
                <Route path="/showreels" element={<ShowreelsPage/>}/>
                <Route path="/projects" element={<ProjectsPage/>}/>
                <Route path="/amv" element={<AmvPage/>}/>
                <Route path="/contact" element={<ContactPage/>}/>
                <Route path="/kosh" element={<LoginPage/>}/>
                <Route path="*" element={<NotFoundPage/>}/>
              </Routes>

              <Footer/>
            </div>
          </div>
        </BrowserRouter>
      </QueryClientProvider>
  );
}

export default App;
