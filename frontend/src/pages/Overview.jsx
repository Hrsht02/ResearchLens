import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, Database, Gauge, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import StatCard from "../components/StatCard";

export default function Overview() {
  const [health, setHealth] = useState(null);
  const [collection, setCollection] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.health(), api.collection()]).then(([h,c]) => {
      setHealth(h); setCollection(c);
    }).catch(e => setError(e.message));
  }, []);
  return <div className="page-content">
    <section className="hero-panel"><div className="hero-copy">
      <div className="pill"><span className="pulse"/> RESEARCH ENVIRONMENT</div>
      <h2>Make every answer<br/><em>accountable to evidence.</em></h2>
      <p>Explore scientific literature with hybrid retrieval, inspect citations, and measure every stage of your RAG pipeline.</p>
      <Link className="primary-button" to="/workspace">Open RAG workspace <ArrowUpRight size={16}/></Link>
    </div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
      <div className="core-node"><Sparkles size={30}/></div><div className="node node-a">BGE</div>
      <div className="node node-b">BM25</div><div className="node node-c">RRF</div><div className="node node-d">LLM</div>
    </div></section>
    {error && <div className="notice warning">{error}. Start the API and Qdrant to load live status.</div>}
    <div className="section-heading"><div><h3>System snapshot</h3><p>Live status from your local ResearchLens API</p></div>
      <span className="live-label"><span className="status-dot"/> LIVE CONNECTION</span></div>
    <div className="stats-grid">
      <StatCard label="Indexed documents" value={collection?.points_count ?? "—"} detail="Qdrant collection points" icon={Database}/>
      <StatCard label="API status" value={health?.status === "ok" ? "Online" : "—"} detail={health?.qdrant || "Waiting for connection"} icon={Activity} tone="green"/>
      <StatCard label="Retrieval engine" value="BGE + Qdrant" detail="Dense semantic retrieval" icon={Layers3} tone="blue"/>
      <StatCard label="LLM connection" value={health?.llm_configured ? "Configured" : "Not configured"} detail="xAI / Grok API key" icon={ShieldCheck} tone="amber"/>
    </div>
    <div className="section-heading"><div><h3>Research workflow</h3><p>Move from corpus to measurable answers</p></div></div>
    <div className="workflow-grid">
      <Link to="/ingestion" className="workflow-card"><div className="workflow-icon blue"><Database/></div><h4>01 · Build your corpus</h4><p>Index abstracts and documents into your local Qdrant collection.</p><span>Manage ingestion <ArrowUpRight size={14}/></span></Link>
      <Link to="/workspace" className="workflow-card"><div className="workflow-icon violet"><Sparkles/></div><h4>02 · Ask with evidence</h4><p>Retrieve relevant passages, rerank candidates, and inspect citations.</p><span>Open workspace <ArrowUpRight size={14}/></span></Link>
      <Link to="/evaluation" className="workflow-card"><div className="workflow-icon amber"><Gauge/></div><h4>03 · Evaluate quality</h4><p>Track retrieval metrics, judge agreement, and experiment outcomes.</p><span>View evaluation <ArrowUpRight size={14}/></span></Link>
    </div>
  </div>;
}
