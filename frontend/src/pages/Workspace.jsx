import { useState } from "react";
import { ArrowUp, BookOpen, Clock3, FileText, LoaderCircle, ShieldAlert, Sparkles } from "lucide-react";
import { api } from "../services/api";

export default function Workspace() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); if (!question.trim() || loading) return;
    setLoading(true); setError(""); setResult(null);
    try { setResult(await api.ask({ question: question.trim(), top_k: 5 })); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <div className="page-content workspace-page">
    <div className="workspace-intro"><div className="pill"><Sparkles size={12}/> GROUNDED RESEARCH ASSISTANT</div>
      <h2>What would you like<br/>to <em>investigate?</em></h2>
      <p>Ask a question about your indexed corpus. ResearchLens retrieves supporting documents and returns traceable citations.</p>
    </div>
    <form className="question-box" onSubmit={submit}>
      <textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="e.g. What evidence supports the effectiveness of the intervention, and what limitations were reported?" rows={3}/>
      <div className="question-footer"><span><BookOpen size={14}/> Answers are restricted to indexed evidence</span>
        <button className="primary-button" disabled={loading || question.trim().length < 3}>{loading ? <><LoaderCircle className="spin" size={16}/> Researching</> : <>Ask ResearchLens <ArrowUp size={16}/></>}</button>
      </div>
    </form>
    {error && <div className="notice warning"><ShieldAlert size={17}/>{error}</div>}
    {result && <section className="answer-panel">
      <div className="answer-heading"><div><span className="eyebrow">RESEARCH RESPONSE</span><h3>{result.abstained ? "Insufficient evidence" : "Evidence-based answer"}</h3></div>
        <span className={result.abstained ? "tag warning-tag" : "tag success-tag"}>{result.abstained ? "ABSTAINED" : "GENERATED"}</span></div>
      <div className="answer-text">{result.answer}</div>
      {result.flags?.length > 0 && <div className="flag-row">{result.flags.map(f=><span className="tag warning-tag" key={f}>{f.replaceAll("_"," ")}</span>)}</div>}
      <div className="answer-meta"><span><Clock3 size={14}/> {result.diagnostics?.latency_ms ?? "—"} ms</span><span>{result.diagnostics?.retrieved ?? 0} candidates retrieved</span></div>
      <div className="citation-heading"><h4>Sources</h4><span>{result.citations?.length || 0} cited documents</span></div>
      {result.citations?.length ? result.citations.map(c=><article className="citation-card" key={c.doc_id}>
        <div className="citation-id"><FileText size={15}/><code>{c.doc_id}</code></div><h4>{c.title}</h4><p>{c.snippet}</p>
        <div className="citation-score">Retrieval score: {typeof c.score === "number" ? c.score.toFixed(4) : "n/a"}</div>
      </article>) : <p className="muted">No citations were returned for this response.</p>}
    </section>}
    {!result && !loading && <div className="suggestion-row"><span>TRY ASKING</span>
      {["What are the main findings across these studies?","Which limitations appear most frequently?"].map(q=><button key={q} onClick={()=>setQuestion(q)}>{q}</button>)}
    </div>}
  </div>;
}
