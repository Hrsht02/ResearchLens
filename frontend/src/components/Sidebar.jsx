import { NavLink } from "react-router-dom";
import { Activity, BookOpen, Database, FlaskConical, LayoutDashboard, ScanSearch } from "lucide-react";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/workspace", label: "RAG workspace", icon: ScanSearch },
  { to: "/ingestion", label: "Ingestion", icon: Database },
  { to: "/evaluation", label: "Evaluation", icon: FlaskConical },
];

export default function Sidebar() {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><BookOpen size={19}/></div>
      <div><strong>ResearchLens</strong><span>RAG RESEARCH LAB</span></div>
    </div>
    <div className="nav-caption">WORKSPACE</div>
    <nav>{links.map(({to,label,icon:Icon}) =>
      <NavLink key={to} to={to} end={to === "/"} className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
        <Icon size={17}/><span>{label}</span>
      </NavLink>)}</nav>
    <div className="sidebar-bottom"><div className="status-dot"/> Local research environment
      <small><Activity size={13}/> Evidence over intuition</small></div>
  </aside>;
}
