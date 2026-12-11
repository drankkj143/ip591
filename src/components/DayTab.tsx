import {useState} from 'react';
import {DAYS,SLOTS} from '../config';
import {pairsFor} from '../lib/schedule';
import {DAY,fmt,short,weekOf} from '../lib/time';
import type {Anchor,DayChange,Overrides,Pair} from '../types';
interface Props{pairs:Pair[];chs:DayChange[];save:(c:DayChange[])=>void;ov:Overrides;anchor:Anchor;today:string;titles:string[]}
const KINDS=['ЛК','ПЗ','ЛР','ЛК/ПЗ','ПЗ (Ф)',''];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const slotOpts=SLOTS.map((s,i)=><option key={i} value={i+1}>{i+1}-я · {fmt(s[0])}–{fmt(s[1])}</option>);
export function DayTab({pairs,chs,save,ov,anchor,today,titles}:Props){
  const [date,setDate]=useState(today);
  const [note,setNote]=useState('');
  const [mv,setMv]=useState<{id:string;mode:'move'|'change'}|null>(null);
  const [f,setF]=useState({toDate:'',toSlot:1,room:'',teacher:''});
  const [a,setA]=useState({s:1,t:'',k:'ПЗ',p:'',r:'',g:0 as 0|1|2});
  const u=Date.parse(date);
  const dow=Number.isNaN(u)?7:(new Date(u).getUTCDay()+6)%7+1;
  const week=dow===7?0:weekOf(u-(dow-1)*DAY,anchor);
  const base=dow===7?[]:pairsFor(pairs,week,dow,date,ov).sort((x,y)=>x.s-y.s||x.g-y.g);
  const of=(id:string)=>chs.find(c=>c.date===date&&c.pairId===id);
  const put=(c:DayChange)=>save([...chs.filter(x=>!(x.date===c.date&&x.pairId&&x.pairId===c.pairId)),c]);
  const drop=(id:string)=>save(chs.filter(x=>x.id!==id));
  const n=note.trim()||undefined;
  const label=(c:DayChange)=>c.kind==='cancel'?'отменена':c.kind==='move'?`перенесена на ${short(c.toDate??c.date)}, ${c.toSlot}-я`:'изменена';
  const extra=chs.filter(c=>c.kind==='add'?c.date===date:c.kind==='move'&&(c.toDate??c.date)===date&&c.date!==date);
  return <>
    <div className="fm">
      <label className="mu">Дата<input type="date" value={date} onChange={e=>{setDate(e.target.value);setMv(null)}}/></label>
      <label className="mu">Комментарий (необязательно)<input value={note} placeholder="например: преподаватель болеет" onChange={e=>setNote(e.target.value)}/></label>
    </div>
    <div className="ph">{dow===7?'Воскресенье, пар нет':`${DAYS[dow-1]} · неделя ${week}`}</div>
    {base.map(p=>{const c=of(p.id);return <div key={p.id}>
      <div className="it"><span>{p.s}-я · {p.t}{p.k&&` (${p.k})`}{p.g>0&&` · ${p.g} подгр.`}{c&&<b> · {label(c)}</b>}</span>
        <span>{c?<button onClick={()=>drop(c.id)}>Вернуть</button>:<>
          <button onClick={()=>put({id:uid(),kind:'cancel',date,pairId:p.id,note:n})}>Отменить</button>{' '}
          <button onClick={()=>{setMv({id:p.id,mode:'move'});setF({...f,toDate:date,toSlot:p.s})}}>Перенести</button>{' '}
          <button onClick={()=>{setMv({id:p.id,mode:'change'});setF({...f,room:'',teacher:''})}}>Изменить</button></>}</span></div>
      {mv?.id===p.id&&mv.mode==='move'&&<div className="fm">
        <input type="date" value={f.toDate} onChange={e=>setF({...f,toDate:e.target.value})}/>
        <select value={f.toSlot} onChange={e=>setF({...f,toSlot:+e.target.value})}>{slotOpts}</select>
        <button onClick={()=>{put({id:uid(),kind:'move',date,pairId:p.id,toDate:f.toDate||date,toSlot:f.toSlot,note:n});setMv(null)}}>Перенести</button>
        <button onClick={()=>setMv(null)}>Отмена</button></div>}
      {mv?.id===p.id&&mv.mode==='change'&&<div className="fm">
        <input placeholder={`Аудитория (сейчас ${p.r||'—'})`} value={f.room} onChange={e=>setF({...f,room:e.target.value})}/>
        <input placeholder={`Преподаватель (сейчас ${p.p||'—'})`} value={f.teacher} onChange={e=>setF({...f,teacher:e.target.value})}/>
        <button onClick={()=>{put({id:uid(),kind:'change',date,pairId:p.id,room:f.room.trim()||undefined,teacher:f.teacher.trim()||undefined,note:n});setMv(null)}}>Применить</button>
        <button onClick={()=>setMv(null)}>Отмена</button></div>}
    </div>})}
    {extra.map(c=><div className="it" key={c.id}>
      <span>{c.kind==='add'?`Добавлена: ${c.add?.s}-я · ${c.add?.t}`:`Перенесена сюда с ${short(c.date)}: ${pairs.find(p=>p.id===c.pairId)?.t??''}, ${c.toSlot}-я`}</span>
      <button onClick={()=>drop(c.id)}>Убрать</button></div>)}
    <div className="ph">Добавить пару на этот день</div>
    <div className="fm">
      <select value={a.s} onChange={e=>setA({...a,s:+e.target.value})}>{slotOpts}</select>
      <input list="ttl2" placeholder="Предмет" value={a.t} onChange={e=>setA({...a,t:e.target.value})}/>
      <datalist id="ttl2">{titles.map(t=><option key={t} value={t}/>)}</datalist>
      <select value={a.k} onChange={e=>setA({...a,k:e.target.value})}>{KINDS.map(k=><option key={k} value={k}>{k||'без типа'}</option>)}</select>
      <input placeholder="Преподаватель" value={a.p} onChange={e=>setA({...a,p:e.target.value})}/>
      <input placeholder="Аудитория" value={a.r} onChange={e=>setA({...a,r:e.target.value})}/>
      <select value={a.g} onChange={e=>setA({...a,g:+e.target.value as 0|1|2})}><option value={0}>Для всех</option><option value={1}>1 подгруппа</option><option value={2}>2 подгруппа</option></select>
      <button onClick={()=>{if(!a.t.trim()||dow===7)return;save([...chs,{id:uid(),kind:'add',date,note:n,add:{...a,t:a.t.trim(),p:a.p.trim(),r:a.r.trim()}}]);setA({...a,t:'',p:'',r:''})}}>Добавить пару</button>
    </div>
  </>;
}
