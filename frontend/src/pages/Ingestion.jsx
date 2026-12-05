import { useState } from "react";
import { Database, FilePlus2, LoaderCircle, UploadCloud } from "lucide-react";
import { api } from "../services/api";

export default function Ingestion() {
  const [raw, setRaw] = useState('[\n  {\n    "doc_id": "paper-001",\n    "title": "Example research paper",\n    "abstract": "Paste a scientific abstract here. This document will be embedded and indexed in Qdrant."\n  }\n]');
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function ingest(e) {
    e.preventDefault(); setError(""); setStatus("");
    let docs;
    try { docs = JSON.parse(raw); if (!Array.isArray(docs) || !docs.length) throw new Error("Provide a non-empty JSON array."); }
    catch (err) { setError(`Invalid JSON: ${err.message}`); return; }
    setLoading(true);
    try { const result = await api.ingest(docs); setStatus(`${result.indexed} document(s) indexed successfully.`); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <div className="page-content">
    <div className="page-lead"><div className="page-icon"><Database/></div><div><h2>Corpus ingestion</h2><p>Prepare your scientific corpus and index documents for semantic retrieval.</p></div></div>
    <div className="ingest-layout"><section className="panel">
      <div className="panel-title"><div><h3>Index documents</h3><p>Provide an array of document objects.</p></div><span className="tag">JSON</span></div>
      <form onSubmit={ingest}><label className="field-label">DOCUMENT PAYLOAD</label>
        <textarea className="code-input" value={raw} onChange={e=>setRaw(e.target.value)} rows={16} spellCheck="false"/>
        {error && <div className="notice warning">{error}</div>}{status && <div className="notice success">{status}</div>}
        <button className="primary-button" disabled={loading}>{loading ? <><LoaderCircle className="spin"/> Indexing</> : <><UploadCloud size={16}/> Embed and index</>}</button>
      </form></section>
      <aside className="panel tips-panel"><FilePlus2 size={22}/><h3>Document schema</h3>
        <p>Each record requires three fields:</p><div className="schema-row"><code>doc_id</code><span>Stable unique identifier</span></div>
        <div className="schema-row"><code>title</code><span>Paper or document title</span></div>
        <div className="schema-row"><code>abstract</code><span>Text used for embedding and evidence</span></div>
        <div className="notice info">Start with a small sample corpus. The first BGE model download may take a few minutes.</div>
      </aside></div>
  </div>;
}
