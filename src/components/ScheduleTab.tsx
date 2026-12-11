import {useState} from 'react';
import {DAYS,SLOTS} from '../config';
import {DAY,fmt,iso,short} from '../lib/time';
import type {Pair} from '../types';
const KINDS=['ЛК','ПЗ','ЛР','ЛК/ПЗ','ПЗ (Ф)',''];
const BLANK={d:1,s:1,w:'1234',t:'',k:'ЛК',p:'',r:'',g:0 as 0|1|2,from:'',to:''};
const wlabel=(w:string)=>w==='1234'?'каждую неделю':'нед. '+w.split('').join(',');
export function ScheduleTab({pairs,save,titles}:{pairs:Pair[];save:(p:Pair[])=>void;titles:string[]}){
  const [f,setF]=useState(BLANK);
  const [editId,setEditId]=useState('');
  const [closeFrom,setCloseFrom]=useState('');
  const [json,setJson]=useState('');
  const [msg,setMsg]=useState('');
  const toggleW=(n:string)=>{
    const w=[...'1234'].filter(x=>x===n?!f.w.includes(x):f.w.includes(x)).join('');
    setF({...f,w});
  };
  const submit=()=>{
    if(!f.t.trim()||!f.w){setMsg('Укажи предмет и хотя бы одну неделю');return}
    const item:Pair={id:editId||'p'+Date.now().toString(36),d:f.d,s:f.s,w:f.w,t:f.t.trim(),k:f.k,p:f.p.trim(),r:f.r.trim(),g:f.g,...(f.from?{from:f.from}:{}),...(f.to?{to:f.to}:{})};
    save(editId?pairs.map(x=>x.id===editId?item:x):[...pairs,item]);
    setEditId('');setF({...BLANK,d:f.d});setMsg('');
  };
  const edit=(p:Pair)=>{setEditId(p.id);setMsg('');setF({d:p.d,s:p.s,w:p.w,t:p.t,k:p.k,p:p.p,r:p.r,g:p.g,from:p.from??'',to:p.to??''})};
  const closeAll=()=>{
    if(!closeFrom)return;
    const last=iso(Date.parse(closeFrom)-DAY);
    save(pairs.map(p=>!p.to||p.to>last?{...p,to:last}:p));
    setMsg(`Все текущие пары закончатся ${short(last)} включительно`);
  };
  const importJson=()=>{
    try{
      const arr=JSON.parse(json) as Partial<Pair>[];
      const ok=Array.isArray(arr)&&arr.length>0&&arr.every(x=>typeof x.d==='number'&&x.d>=1&&x.d<=6&&typeof x.s==='number'&&x.s>=1&&x.s<=5&&typeof x.w==='string'&&typeof x.t==='string');
      if(!ok)throw new Error('format');
      const add=arr.map((x,i)=>({k:'',p:'',r:'',g:0,...x,id:x.id??'i'+Date.now().toString(36)+i})) as Pair[];
      save([...pairs,...add]);setJson('');setMsg(`Добавлено пар: ${add.length}`);
    }catch{setMsg('Не получилось разобрать JSON: нужен массив пар с полями d, s, w, t')}
  };
  const del=(p:Pair)=>{if(confirm(`Удалить «${p.t}» (${DAYS[p.d-1]}, ${p.s}-я пара)?`))save(pairs.filter(x=>x.id!==p.id))};
  return <>
    <div className="fm">
      <select value={f.d} onChange={e=>setF({...f,d:+e.target.value})}>{DAYS.map((x,i)=><option key={x} value={i+1}>{x}</option>)}</select>
      <select value={f.s} onChange={e=>setF({...f,s:+e.target.value})}>{SLOTS.map((s,i)=><option key={i} value={i+1}>{i+1}-я пара · {fmt(s[0])}–{fmt(s[1])}</option>)}</select>
      <div className="chk">{['1','2','3','4'].map(n=><button key={n} className={f.w.includes(n)?'on':''} onClick={()=>toggleW(n)}>{n}</button>)}<span className="mu">недели цикла</span></div>
      <input list="ttl" placeholder="Предмет" value={f.t} onChange={e=>setF({...f,t:e.target.value})}/>
      <datalist id="ttl">{titles.map(t=><option key={t} value={t}/>)}</datalist>
      <select value={f.k} onChange={e=>setF({...f,k:e.target.value})}>{KINDS.map(k=><option key={k} value={k}>{k||'без типа'}</option>)}</select>
      <input placeholder="Преподаватель" value={f.p} onChange={e=>setF({...f,p:e.target.value})}/>
      <input placeholder="Аудитория" value={f.r} onChange={e=>setF({...f,r:e.target.value})}/>
      <select value={f.g} onChange={e=>setF({...f,g:+e.target.value as 0|1|2})}><option value={0}>Для всех</option><option value={1}>1 подгруппа</option><option value={2}>2 подгруппа</option></select>
      <label className="mu">Действует с<input type="date" value={f.from} onChange={e=>setF({...f,from:e.target.value})}/></label>
      <label className="mu">Действует по<input type="date" value={f.to} onChange={e=>setF({...f,to:e.target.value})}/></label>
      <button onClick={submit}>{editId?'Сохранить':'Добавить пару'}</button>
      {editId&&<button onClick={()=>{setEditId('');setF(BLANK)}}>Отмена</button>}
    </div>
    {msg&&<div className="it"><b>{msg}</b></div>}
    {DAYS.map((name,i)=>{
      const list=pairs.filter(p=>p.d===i+1).sort((a,b)=>a.s-b.s||a.g-b.g);
      return list.length>0&&<div key={name}><div className="ph">{name}</div>
        {list.map(p=><div className="it" key={p.id}>
          <span>{p.s}-я · {wlabel(p.w)} · {p.t}{p.k&&` (${p.k})`}{p.g>0&&` · ${p.g} подгр.`}{p.r&&` · ${p.r}`}{p.from&&` · с ${short(p.from)}`}{p.to&&` · до ${short(p.to)}`}</span>
          <span><button onClick={()=>edit(p)}>Изменить</button>{' '}<button onClick={()=>del(p)}>Удалить</button></span>
        </div>)}</div>;
    })}
    <div className="ph">Новый семестр</div>
    <div className="fm">
      <label className="mu">Закончить все текущие пары с даты<input type="date" value={closeFrom} onChange={e=>setCloseFrom(e.target.value)}/></label>
      <button onClick={closeAll}>Закончить расписание</button>
      <textarea placeholder="Вставь JSON с парами нового семестра (я подготовлю его по файлу расписания)" value={json} onChange={e=>setJson(e.target.value)}/>
      <button onClick={importJson}>Добавить пары из JSON</button>
    </div>
  </>;
}
