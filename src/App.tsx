import {useEffect,useState} from 'react';
import {ANCHOR,DAYS} from './config';
import {DayView} from './components/DayView';
import {AdminPanel} from './components/AdminPanel';
import {useOverrides} from './hooks/useOverrides';
import {DAY,dd,iso,nowMinsk,weekOf} from './lib/time';
import {UPDATED,pairsFor,status} from './lib/schedule';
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
  const pairs=pairsFor(wk,dy,iso(date(dy)),merged);
  const st=status([...new Set(pairs.map(p=>p.s))].sort(),isToday,n.min);
  return <div className="w">
    <h1>Расписание · ИП-591</h1>
    <div className="sub">2 курс · Академия связи · файл от {UPDATED}</div>
    <div className="bar">{[1,2,3,4].map(i=><button key={i} className={(i===wk?'on ':'')+(i===cur?'today':'')} onClick={()=>setWk(i)}>Неделя {i}<small>{i===cur?'сейчас':'\u00a0'}</small></button>)}</div>
    <div className="bar">{DAYS.map((x,i)=><button key={x} className={(i+1===dy?'on ':'')+(wk===cur&&i+1===n.dow?'today':'')} onClick={()=>setDy(i+1)}>{x}<small>{dd(date(i+1))}</small></button>)}</div>
    <div className="st"><b>{st.title}</b>{st.sub&&<div>{st.sub}</div>}</div>
    <DayView pairs={pairs} isToday={isToday} min={n.min}/>
    <div className="ft">Время по Минску. Подгруппы в лабораторных: левая колонка исходного файла — 1 подгр., правая — 2 подгр.</div>
    {hash==='#admin'&&<AdminPanel ov={merged} save={save} shared={shared} error={error} monday={iso(n.mon)}/>}
  </div>;
}
