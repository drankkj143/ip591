import {SLOTS} from '../config';
import type {Pair} from '../types';
import {fmt} from '../lib/time';
import {PairCard} from './PairCard';
export function DayView({pairs,isToday,min}:{pairs:Pair[];isToday:boolean;min:number}){
  const sl=[...new Set(pairs.map(p=>p.s))].sort();
  if(!sl.length)return <div className="empty">В этот день занятий нет</div>;
  const rows=[];
  for(let s=sl[0];s<=sl[sl.length-1];s++){
    const [b,e]=SLOTS[s-1],x=pairs.filter(p=>p.s===s);
    if(!x.length){rows.push(<div className="win" key={s}>окно · {fmt(b)}–{fmt(e)}</div>);continue}
    const gs=x.filter(p=>p.g);
    rows.push(
      <div className={'row'+(isToday&&min>=b&&min<e?' now':'')} key={s}>
        <div className="tm"><b>{fmt(b)}</b><span>{fmt(e)}</span><i>{s}</i></div>
        <div>
          {x.filter(p=>!p.g).map((p,i)=><PairCard key={i} p={p}/>)}
          {gs.length>0&&<div className="sp"><PairCard g={1} p={gs.find(p=>p.g===1)}/><PairCard g={2} p={gs.find(p=>p.g===2)}/></div>}
        </div>
      </div>);
  }
  return <>{rows}</>;
}
