'use client';
import Link from 'next/link';
import {Search,ChevronRight,Inbox} from 'lucide-react';
import {useState,useEffect} from 'react';
export function Title({title,text,action}:{title:string;text:string;action?:React.ReactNode}){return <div className="page-title"><div><h1>{title}</h1><p>{text}</p></div>{action}</div>}
export function SectionTitle({title,href,label}:{title:string;href?:string;label?:string}){return <div className="section-title"><h2>{title}</h2>{href&&<Link className="text-link" href={href}>{label||'View all'}<ChevronRight size={14}/></Link>}</div>}
export function Filter({value,onChange,placeholder}:{value:string;onChange:(v:string)=>void;placeholder:string}){return <label className="filter-input"><Search size={17}/><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/></label>}
export function Empty({title,children}:{title:string;children:React.ReactNode}){return <div className="empty"><Inbox size={25}/><h3>{title}</h3><p>{children}</p></div>}
export function useItem(){const [item,setItem]=useState('');useEffect(()=>{const read=()=>setItem(new URLSearchParams(location.search).get('item')||'');read();window.addEventListener('popstate',read);window.addEventListener('lab-route',read);const timer=setInterval(read,250);return()=>{clearInterval(timer);window.removeEventListener('popstate',read);window.removeEventListener('lab-route',read)}},[]);return item}
export function download(name:string,data:string,type='application/json'){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export function Field({label,unit,children}:{label:string;unit?:string;children:React.ReactNode}){return <label className="field"><span>{label}{unit&&<small>{unit}</small>}</span>{children}</label>}
export function Segments<T extends string>({values,value,set}:{values:readonly T[];value:T;set:(v:T)=>void}){return <div className="segments">{values.map(v=><button key={v} className={v===value?'active':''} aria-pressed={v===value} onClick={()=>set(v)}>{v}</button>)}</div>}
