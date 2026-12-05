import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Overview from "./pages/Overview";
import Workspace from "./pages/Workspace";
import Ingestion from "./pages/Ingestion";
import Evaluation from "./pages/Evaluation";

const pageMeta = {
  "/": ["Overview","Your evidence-grounded research environment"],
  "/workspace": ["RAG workspace","Ask questions and inspect supporting evidence"],
  "/ingestion": ["Ingestion","Build and manage your indexed research corpus"],
  "/evaluation": ["Evaluation","Measure quality, reliability, and system performance"],
};

export default function App() {
  const location = useLocation();
  const [title,subtitle] = pageMeta[location.pathname] || pageMeta["/"];
  return <div className="app-shell"><Sidebar/><main className="main-area">
    <Topbar title={title} subtitle={subtitle}/>
    <Routes><Route path="/" element={<Overview/>}/><Route path="/workspace" element={<Workspace/>}/>
      <Route path="/ingestion" element={<Ingestion/>}/><Route path="/evaluation" element={<Evaluation/>}/></Routes>
    <footer className="footer"><span>RESEARCHLENS · RESEARCH WITH TRACEABLE EVIDENCE</span><span>LOCAL DEVELOPMENT BUILD</span></footer>
  </main></div>;
}
