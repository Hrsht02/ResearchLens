import { useState } from "react";
import { BarChart3, FlaskConical, Info, Target } from "lucide-react";

const runs = [
  ["A","Dense only","Baseline semantic retrieval"],
  ["B","BM25 only","Lexical retrieval baseline"],
  ["C","Hybrid RRF","Dense + sparse fusion"],
  ["D","Hybrid + rerank","Cross-encoder reranking"],
  ["E","Query rewrite","Rewrite before retrieval"],
  ["F","HyDE","Hypothetical document embedding"],
  ["G","Claim verification","Best retrieval + claim checking"],
];
export default function Evaluation() {
  const [selected,setSelected] = useState("A");
  return <div className="page-content">
    <div className="page-lead"><div className="page-icon amber"><FlaskConical/></div><div><h2>Evaluation lab</h2><p>Design controlled experiments and compare retrieval and generation quality.</p></div></div>
    <div className="notice info"><Info size={17}/> Metrics shown here are experiment definitions, not fabricated benchmark results. Run the backend evaluation harness and import measured outputs before reporting scores.</div>
    <div className="evaluation-grid">
      <section className="panel"><div className="panel-title"><div><h3>Ablation matrix</h3><p>Choose a run to inspect its configuration.</p></div><span className="tag">7 RUNS</span></div>
        <div className="run-list">{runs.map(([id,name,desc])=><button key={id} className={`run-row ${selected===id?"selected":""}`} onClick={()=>setSelected(id)}>
          <span className="run-id">{id}</span><span><strong>{name}</strong><small>{desc}</small></span><span className="run-arrow">↗</span>
        </button>)}</div>
      </section>
      <section className="panel run-detail"><div className="panel-title"><div><h3>Run {selected}</h3><p>Experiment design</p></div><Target/></div>
        <div className="metric-placeholder"><BarChart3 size={28}/><strong>Awaiting experiment results</strong><span>Execute the evaluation runner to populate this view.</span></div>
        <div className="metric-list"><div><span>Retrieval metrics</span><strong>Recall@5 · Recall@20 · MRR@10 · nDCG@10</strong></div>
          <div><span>Generation metrics</span><strong>Faithfulness · Answer relevancy · Context precision</strong></div>
          <div><span>Operational metrics</span><strong>p50 / p95 latency · tokens · cost</strong></div></div>
      </section>
    </div>
    <section className="panel evaluation-note"><h3>Evaluation principles</h3><ul><li>Keep a held-out question set for final comparisons.</li><li>Manually verify generated reference answers before using them as gold labels.</li><li>Use a judge model different from the answer generator where possible.</li><li>Report failure cases and confidence limitations alongside aggregate metrics.</li></ul></section>
  </div>;
}
