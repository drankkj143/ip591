import {useEffect,useState} from 'react';
import {ANCHOR,DAYS,EV_LABEL,SLOTS} from './config';
import {DayView} from './components/DayView';
import {AdminPanel} from './components/AdminPanel';
import {useOverrides} from './hooks/useOverrides';
import {DAY,iso,nowMinsk,toMin,weekOf} from './lib/time';
import {UPDATED,badgeFor,eventsOn,pairsFor,status,teacherOf} from './lib/schedule';
import type {Span} from './lib/schedule';
const fullDate=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
export default function App(){
  const [,tick]=useState(0);
  const {merged,save,error,shared}=useOverrides();
  const [hash,setHash]=useState(location.hash);
  const n=nowMinsk(),cur=weekOf(n.mon,merged.anchor??ANCHOR);
  const [wk,setWk]=useState(n.dow===7?cur%4+1:cur);
  const [dy,setDy]=useState(n.dow===7?1:n.dow);
  useEffect(()=>{
    const t=setInterval(()=>tick(x=>x+1),30000),h=()=>setHash(location.hash);
    addEventListener('hashchange',h);
    return()=>{clearInterval(t);removeEventListener('hashchange',h)};
  },[]);
  const off=((wk-cur+4)%4)*7*DAY,date=(d:number)=>n.mon+off+(d-1)*DAY;
  const isToday=wk===cur&&dy===n.dow;
  const all=merged.events??[],day=iso(date(dy));
  const pairs=pairsFor(wk,dy,day,merged),events=eventsOn(all,day);
  const spans:Span[]=[...new Set(pairs.map(p=>p.s))].map(s=>({b:SLOTS[s-1][0],e:SLOTS[s-1][1],label:`${s}-я пара`})).concat(events.map(v=>({b:toMin(v.start),e:toMin(v.end),label:EV_LABEL[v.type].toLowerCase()})));
  const st=status(spans,isToday,n.min),today=iso(n.u);
  return <div className="w">
    <header><b>ИП-591</b><span>2 курс · Академия связи</span></header>
    <div className="top">
      <div className="seg">{[1,2,3,4].map(i=><button key={i} className={(i===wk?'on ':'')+(i===cur?'cur':'')} onClick={()=>setWk(i)}>Неделя {i}</button>)}</div>
      <div className="days">{DAYS.map((x,i)=><button key={x} className={(i+1===dy?'on ':'')+(wk===cur&&i+1===n.dow?'cur':'')} onClick={()=>setDy(i+1)}><small>{x}</small>{iso(date(i+1)).slice(8)}</button>)}</div>
    </div>
    <h1 className="dh">{fullDate.format(date(dy))}</h1>
    <div className="st"><b>{st.title}</b>{st.sub&&<div>{st.sub}</div>}</div>
    <DayView pairs={pairs} events={events} teacherOf={teacherOf} badge={t=>badgeFor(all,t,today)} isToday={isToday} min={n.min}/>
    <div className="ft">Время по Минску · файл академии от {UPDATED} · подгруппы в лабораторных: левая колонка файла — 1, правая — 2</div>
    {hash==='#admin'&&<AdminPanel ov={merged} save={save} shared={shared} error={error} monday={iso(n.mon)}/>}
  </div>;
}
