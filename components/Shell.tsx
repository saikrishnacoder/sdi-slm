'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import { useState,useEffect,useMemo,useRef } from 'react';
import { Search,PanelLeftClose,PanelLeftOpen,Menu,X,ChevronRight,Moon,Sun,BookOpen,Calculator,FileText,Layers3 } from 'lucide-react';
import { pages,href } from '@/lib/routes';
import { modules,sources } from '@/lib/data';
import { references } from '@/lib/references';
import { calculators } from '@/lib/calculations';
import { useLab } from '@/lib/store';
import { Dialog } from './ui/dialog';
type Hit={label:string;type:string;url:string;text:string};
function LabMark(){return <svg width="38" height="40" viewBox="0 0 42 42" fill="none" aria-hidden="true"><rect x="1" y="1" width="40" height="40" rx="9" fill="#1b584e"/><g stroke="#f2f7e9" strokeWidth="1.5" strokeLinejoin="round"><path d="m7 18 14-7 14 7-14 7z"/><path d="m7 23 14 7 14-7m-28 5 14 7 14-7"/><path d="m14 15 14 7m-7-11v5"/></g></svg>}
const hits:Hit[]=[...pages.map(p=>({label:p.title,type:'Workspace',url:href(p.id),text:p.title})),...modules.map(m=>({label:m.title,type:'Module',url:href('library',m.id),text:[m.title,...m.sections.flatMap(s=>[s.title,...s.blocks.map(b=>b.text+' '+(b.rows?.flat().join(' ')||''))])].join(' ')})),...calculators.flatMap(c=>[{label:c.name,type:'Calculator',url:href('calculators',c.id),text:[c.name,c.description,c.formula,c.source].join(' ')},{label:c.name,type:'Formula',url:href('formulas',c.id),text:c.name+' '+c.formula}]),...sources.map(s=>({label:s.title,type:'Source document',url:s.url,text:s.title+' '+s.filename})),...references.map(r=>({label:r.name,type:'Reference',url:href('standards',r.edition),text:[r.name,r.edition,r.org].join(' ')}))];
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname().split('/')[1]||'',current=pages.find(p=>p.id===path)??pages[0];
 const [mobile,setMobile]=useState(false),[collapsed,setCollapsed]=useState(false),[search,setSearch]=useState(false),[query,setQuery]=useState('');
 const {state,change}=useLab();
 const mainRef=useRef<HTMLElement>(null);
 useEffect(()=>{setMobile(false);setSearch(false);mainRef.current?.scrollTo(0,0);window.scrollTo(0,0)},[path]);
 useEffect(()=>{const listen=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setSearch(v=>!v)}if(e.key==='Escape')setMobile(false)};window.addEventListener('keydown',listen);return()=>window.removeEventListener('keydown',listen)},[]);
 const results=useMemo(()=>{const words=query.trim().toLowerCase().split(/\s+/);if(!query.trim())return hits.slice(1,9);return hits.filter(h=>words.every(w=>h.text.toLowerCase().includes(w))).sort((a,b)=>Number(b.label.toLowerCase().includes(query.toLowerCase()))-Number(a.label.toLowerCase().includes(query.toLowerCase()))).slice(0,50)},[query]);
 return <div className={'app-shell '+(collapsed?'is-collapsed ':'')+(mobile?'is-mobile-open':'')}><a className="skip" href="#main-content">Skip to content</a>{mobile&&<button aria-label="Close navigation" className="nav-overlay" onClick={()=>setMobile(false)}/>}
 <aside className="sidebar"><Link href="/" className="brand"><LabMark/><span><strong>Performance Lab</strong><small>Solar Decathlon India</small></span></Link><button className="mobile-close icon-btn" aria-label="Close navigation" onClick={()=>setMobile(false)}><X/></button><nav aria-label="Main navigation">{['Overview','Learning','Engineering','Resources'].map(group=><div className="nav-group" key={group}><div className="group-name">{group}</div>{pages.filter(p=>p.group===group).map(p=><Link key={p.id} title={p.title} aria-current={path===p.id?'page':undefined} className={'nav-item '+(path===p.id?'selected':'')} href={href(p.id)}><p.icon size={17}/><span>{p.title}</span></Link>)}</div>)}</nav><div className="sidebar-bottom"><Link className={'nav-item '+(path==='settings'?'selected':'')} href="/settings/" title="Settings"><SettingsIcon/><span>Settings</span></Link><button className="nav-item collapse-side" onClick={()=>setCollapsed(v=>!v)} title="Toggle sidebar">{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}<span>Collapse sidebar</span></button></div></aside>
 <div className="workspace"><header className="topbar"><button className="icon-btn mobile-toggle" aria-label="Open navigation" onClick={()=>setMobile(true)}><Menu size={21}/></button><div className="crumb"><Layers3 size={16}/><span>Learning hub</span><ChevronRight size={13}/><b>{current.title}</b></div><div className="top-actions"><button className="search-trigger" onClick={()=>{setQuery('');setSearch(true)}}><Search size={16}/><span>Search the lab</span><kbd>Ctrl K</kbd></button><button className="icon-btn theme-toggle" title={state.theme==='light'?'Dark mode':'Light mode'} aria-label="Toggle colour theme" onClick={()=>change(s=>({...s,theme:s.theme==='light'?'dark':'light'}))}>{state.theme==='light'?<Moon size={17}/>:<Sun size={17}/>}</button></div></header>
 <main ref={mainRef} id="main-content" tabIndex={-1}>{children}</main></div>
 <Dialog title="Search the lab" open={search} onOpenChange={setSearch}><label className="filter-input"><Search size={17}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes, formulas, calculators and sources" aria-label="Search all content"/></label><div className="hit-list">{results.map(h=><Link onClick={()=>setSearch(false)} key={h.type+h.url} href={h.url}>{h.type==='Module'?<BookOpen size={16}/>:h.type==='Calculator'?<Calculator size={16}/>:<FileText size={16}/>}<span>{h.label}</span><small>{h.type}</small></Link>)}{!results.length&&<p>No matches for “{query}”.</p>}</div></Dialog></div>
}
function SettingsIcon(){const Icon=pages[pages.length-1].icon;return <Icon size={17}/>}
