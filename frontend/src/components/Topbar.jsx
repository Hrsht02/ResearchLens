import { Bell, Command, Search } from "lucide-react";
export default function Topbar({ title, subtitle }) {
  return <header className="topbar">
    <div><div className="eyebrow">RESEARCH WORKSPACE / {title.toUpperCase()}</div>
      <h1>{title}</h1><p>{subtitle}</p></div>
    <div className="top-actions"><div className="search-hint"><Search size={15}/> <span>Search workspace</span><kbd><Command size={11}/> K</kbd></div>
      <button className="icon-button" aria-label="Notifications"><Bell size={17}/></button>
      <div className="avatar">RL</div></div>
  </header>;
}
