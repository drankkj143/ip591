import {useState} from 'react';
import {EV_LABEL,SLOTS} from '../config';
import {SESSION,SUBJECTS,TITLES,teacherOf} from '../lib/schedule';
import {fmt,hhmm,short} from '../lib/time';
import type {EvType,Overrides} from '../types';
import {StudentsTab} from './StudentsTab';
interface Props{ov:Overrides;save:(o:Overrides)=>void;shared:boolean;error:string;monday:string;token:string;isSuper:boolean;authOn:boolean}
const BLANK={subject:TITLES[0],type:'exam' as EvType,date:'',start:'',end:'',room:'',note:'',g:0 as 0|1|2,teacher:''};
export function AdminPanel({ov,save,shared,error,monday,token,isSuper,authOn}:Props){
  const [tab,setTab]=useState<'pairs'|'events'|'students'>('pairs');
  const [f,setF]=useState(BLANK);
  const [editId,setEditId]=useState('');
  const events=[...(ov.events??[])].sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start));
  const setEnd=(k:string,v:string)=>save({...ov,endedFrom:{...ov.endedFrom,[k]:v}});
  const add=()=>{
    if(!f.date||!f.start||!f.end)return;
    const item={...f,id:editId||Date.now().toString(36)};
    save({...ov,events:editId?events.map(x=>x.id===editId?item:x):[...events,item]});
    setEditId('');setF({...BLANK,subject:f.subject,type:f.type});
  };
  const slot=(n:number)=>{if(n)setF({...f,start:hhmm(SLOTS[n-1][0]),end:hhmm(SLOTS[n-1][1])})};
  return <div className="adm">
    <h2>Админ-панель <button onClick={()=>{location.hash=''}}>Закрыть</button></h2>
    <div className="it"><span>{shared?'Правки сразу видят все':'Локальный режим: правки только у тебя'}</span></div>
    {error&&<div className="it"><b>{error}</b></div>}
    <div className="tabs"><button className={tab==='pairs'?'on':''} onClick={()=>setTab('pairs')}>Пары</button>
      <button className={tab==='events'?'on':''} onClick={()=>setTab('events')}>Зачёты и экзамены</button>
      {authOn&&<button className={tab==='students'?'on':''} onClick={()=>setTab('students')}>Студенты</button>}</div>
    {tab==='pairs'&&<>
      <div className="it"><span>Сейчас идёт неделя №</span><span>{[1,2,3,4].map(w=><button key={w} onClick={()=>save({...ov,anchor:{monday,week:w}})}>{w}</button>)}</span></div>
      <div className="it"><b>Предмет закончился с даты</b><span></span></div>
      {SUBJECTS.map(k=><div className="it" key={k}><span>{k.replace('|',' · ').replace(/ · $/,'')}</span>
        <span><input type="date" value={ov.endedFrom[k]||''} onChange={e=>setEnd(k,e.target.value)}/>
        {ov.endedFrom[k]&&<button onClick={()=>setEnd(k,'')}>Вернуть</button>}</span></div>)}
    </>}
    {tab==='events'&&<>
      <div className="fm">
        <select value={f.subject} onChange={e=>setF({...f,subject:e.target.value})}>{TITLES.map(t=><option key={t}>{t}</option>)}</select>
        <select value={f.type} onChange={e=>setF({...f,type:e.target.value as EvType})}>{(Object.keys(EV_LABEL) as EvType[]).map(t=><option key={t} value={t}>{EV_LABEL[t]}</option>)}</select>
        <input type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/>
        <select value="" onChange={e=>slot(+e.target.value)}><option value="">Время по паре…</option>{SLOTS.map((s,i)=><option key={i} value={i+1}>{i+1}-я пара · {fmt(s[0])}–{fmt(s[1])}</option>)}</select>
        <input type="time" value={f.start} onChange={e=>setF({...f,start:e.target.value})}/>
        <input type="time" value={f.end} onChange={e=>setF({...f,end:e.target.value})}/>
        <input placeholder="Аудитория" value={f.room} onChange={e=>setF({...f,room:e.target.value})}/>
        <select value={f.g} onChange={e=>setF({...f,g:+e.target.value as 0|1|2})}><option value={0}>Для всех</option><option value={1}>1 подгруппа</option><option value={2}>2 подгруппа</option></select>
        <input placeholder="Заметка (необязательно)" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
        <input placeholder={'Преподаватель: '+(teacherOf(f.subject)||'—')+' (подставится сам)'} value={f.teacher} onChange={e=>setF({...f,teacher:e.target.value})}/>
        <button onClick={add}>{editId?'Сохранить':'Добавить'}</button>{editId&&<button onClick={()=>{setEditId('');setF(BLANK)}}>Отмена</button>}
      </div>
      {SESSION.some(x=>!events.some(y=>y.id===x.id))&&<div className="it"><span>Даты сессии из файла ещё не загружены</span>
        <button onClick={()=>save({...ov,events:[...events,...SESSION.filter(x=>!events.some(y=>y.id===x.id))]})}>Загрузить сессию</button></div>}
      {events.map(v=><div className="it" key={v.id}><span>{short(v.date)} {v.start}–{v.end} · {EV_LABEL[v.type]} · {v.subject}</span>
        <span><button onClick={()=>{setEditId(v.id);setF({subject:v.subject,type:v.type,date:v.date,start:v.start,end:v.end,room:v.room,note:v.note,g:v.g,teacher:v.teacher??''})}}>Изменить</button>{' '}
        <button onClick={()=>save({...ov,events:events.filter(x=>x.id!==v.id)})}>Удалить</button></span></div>)}
    </>}
    {tab==='students'&&<StudentsTab token={token} isSuper={isSuper}/>}
  </div>;
}
