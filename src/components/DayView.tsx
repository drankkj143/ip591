import type {CSSProperties,ReactNode} from 'react';
import {EV_LABEL,SLOTS} from '../config';
import type {DayPair,EventItem} from '../types';
import {fmt,toMin} from '../lib/time';
import {isLive} from '../lib/schedule';
import {PairCard} from './PairCard';
import {EventCard} from './EventCard';
interface Props{pairs:DayPair[];events:EventItem[];teacherOf:(t:string)=>string;badge:(t:string)=>EventItem|undefined;isToday:boolean;min:number}
export function DayView({pairs,events,teacherOf,badge,isToday,min}:Props){
  const rows:{b:number;node:ReactNode}[]=[];
  const row=(key:string,b:number,e:number,tm:ReactNode,body:ReactNode,on=true)=>{
    const live=on&&isToday&&min>=b&&min<e;
    rows.push({b,node:<div key={key} className={'row'+(live?' now':'')} style={{'--pr':`${live?Math.round((min-b)/(e-b)*100):0}%`} as CSSProperties}>
      <div className="tm">{tm}</div><div className="cards">{body}</div></div>});
  };
  [...new Set(pairs.map(p=>p.s))].forEach(s=>{
    const [b,e]=SLOTS[s-1],x=pairs.filter(p=>p.s===s),gs=x.filter(p=>p.g);
    const clash=events.filter(v=>toMin(v.start)<e&&toMin(v.end)>b);
    const g=(n:1|2)=>{const p=gs.find(q=>q.g===n);return <PairCard g={n} p={p} badge={p&&badge(p.t)}/>};
    row('s'+s,b,e,<><b>{fmt(b)}</b><span>{fmt(e)}</span></>,<>
      {x.filter(p=>!p.g).map((p,i)=><PairCard key={i} p={p} badge={badge(p.t)}/>)}
      {gs.length>0&&<div className="sp">{g(1)}{g(2)}</div>}
      {clash.map(v=><div className="clash" key={v.id}>Пересекается: {EV_LABEL[v.type].toLowerCase()} {v.start}–{v.end}{v.room&&`, ${v.room}`}</div>)}
    </>,x.some(isLive));
  });
  events.forEach(v=>{
    const b=toMin(v.start),e=toMin(v.end);
    row('e'+v.id,b,e,<><b>{v.start}</b><span>{v.end}</span></>,<EventCard e={v} teacher={v.teacher||teacherOf(v.subject)}/>);
  });
  if(!rows.length)return <div className="empty">В этот день занятий нет</div>;
  return <>{rows.sort((a,c)=>a.b-c.b).map(r=>r.node)}</>;
}
