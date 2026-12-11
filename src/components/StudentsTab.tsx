import {useCallback,useEffect,useState} from 'react';
import {supabase} from '../lib/supabase';
import type {Profile,Role} from '../types';
interface Res{ok:boolean;error?:string;login?:string;password?:string}
async function call(token:string,body:object):Promise<Res>{
  const r=await fetch('/api/students',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${token}`},body:JSON.stringify(body)});
  const j=(await r.json().catch(()=>({}))) as Res;
  return {...j,ok:r.ok};
}
export function StudentsTab({token,isSuper}:{token:string;isSuper:boolean}){
  const [list,setList]=useState<Profile[]>([]);
  const [f,setF]=useState({full_name:'',login:'',subgroup:1,eng_group:1,role:'student'});
  const [msg,setMsg]=useState('');
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const load=useCallback(async()=>{
    if(!supabase)return;
    const {data}=await supabase.from('profiles').select('*').order('full_name');
    setList((data as Profile[]|null)??[]);
    setLoading(false);
  },[]);
  useEffect(()=>{load()},[load]);
  const run=async(body:object,done:(r:Res)=>string)=>{
    setBusy(true);setMsg('');
    try{const r=await call(token,body);setMsg(r.ok?done(r):(r.error??'Ошибка'));await load()}
    catch{setMsg('Нет связи с сервером')}
    finally{setBusy(false)}
  };
  const setRole=async(id:string,role:Role)=>{await supabase?.from('profiles').update({role}).eq('id',id);load()};
  return <>
    {isSuper&&<div className="fm">
      <input placeholder="ФИО" value={f.full_name} onChange={e=>setF({...f,full_name:e.target.value})}/>
      <input placeholder="Логин (латиницей)" autoCapitalize="none" value={f.login} onChange={e=>setF({...f,login:e.target.value})}/>
      <select value={f.subgroup} onChange={e=>setF({...f,subgroup:+e.target.value})}><option value={1}>1 подгруппа</option><option value={2}>2 подгруппа</option></select>
      <select value={f.eng_group} onChange={e=>setF({...f,eng_group:+e.target.value})}><option value={1}>Английский: 1 группа</option><option value={2}>Английский: 2 группа</option></select>
      <select value={f.role} onChange={e=>setF({...f,role:e.target.value})}><option value="student">Студент</option><option value="admin">Админ (староста)</option></select>
      <button disabled={busy} onClick={()=>run({action:'create',...f},r=>`Логин: ${r.login} · Пароль: ${r.password} (показан один раз, передай студенту)`)}>{busy&&<span className="spin"/>}Создать</button>
    </div>}
    {msg&&<div className="it"><b>{msg}</b></div>}
    {loading&&<div className="it"><span><span className="spin"/>Загружаем список…</span></div>}
    {list.map(p=><div className="it" key={p.id}>
      <span>{p.full_name} · {p.login} · {p.subgroup??'–'} подгр.</span>
      {p.role==='superadmin'?<span>суперадмин</span>:isSuper?<span>
        <select value={p.role} onChange={e=>setRole(p.id,e.target.value as Role)}><option value="student">студент</option><option value="admin">админ</option></select>{' '}
        <button disabled={busy} onClick={()=>run({action:'reset',id:p.id},r=>`Новый пароль для ${p.login}: ${r.password}`)}>Пароль</button>{' '}
        <button disabled={busy} onClick={()=>{if(confirm(`Удалить ${p.full_name}?`))run({action:'delete',id:p.id},()=>'Удалён')}}>Удалить</button>
      </span>:<span>{p.role==='admin'?'админ':'студент'}</span>}
    </div>)}
  </>;
}
