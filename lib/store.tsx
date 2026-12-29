'use client';
import { createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode } from 'react';
import { initial,type State } from './model';
type Tx=(s:State)=>State;
type Store={state:State;change:(fn:Tx)=>void;ready:boolean;notice:(msg:string)=>void};
const Context=createContext<Store|null>(null);
export const useLab=()=>{const ctx=useContext(Context);if(!ctx)throw Error('Missing project store');return ctx};
let database:Promise<IDBDatabase>|undefined;
function open(){if(!database)database=new Promise((resolve,reject)=>{const req=indexedDB.open('sdi-building-lab',1);req.onupgradeneeded=()=>req.result.createObjectStore('workspace');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return database}
async function read(){const db=await open();return new Promise<State|undefined>((resolve,reject)=>{const r=db.transaction('workspace').objectStore('workspace').get('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function commit(fn:Tx){const db=await open();return new Promise<State>((resolve,reject)=>{const t=db.transaction('workspace','readwrite'),s=t.objectStore('workspace'),q=s.get('data');let result:State;t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);q.onsuccess=()=>{try{result=fn({...initial,...q.result});s.put(result,'data')}catch{t.abort()}}})}
export function LabProvider({children}:{children:ReactNode}){
 const [state,setState]=useState(initial),[ready,setReady]=useState(false),[message,setMessage]=useState('');const channel=useRef<BroadcastChannel|null>(null),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const notice=useCallback((s:string)=>{setMessage(s);clearTimeout(timer.current);timer.current=setTimeout(()=>setMessage(''),4800)},[]);
 useEffect(()=>{const sync=()=>read().then(v=>{if(v)setState({...initial,...v})}).catch(()=>notice('Browser storage is unavailable. Check your browser permissions.'));void sync().finally(()=>setReady(true));if(typeof BroadcastChannel!=='undefined'){channel.current=new BroadcastChannel('sdi-lab-updates');channel.current.onmessage=sync}return()=>channel.current?.close()},[notice]);
 useEffect(()=>{document.documentElement.dataset.theme=state.theme},[state.theme]);
 const change=useCallback((fn:Tx)=>{void commit(fn).then(result=>{setState(result);channel.current?.postMessage('saved')}).catch(()=>notice('Could not save changes to this browser.'))},[notice]);
 return <Context.Provider value={{state,ready,change,notice}}>{children}{message&&<div role="status" className="toast">{message}</div>}</Context.Provider>
}
