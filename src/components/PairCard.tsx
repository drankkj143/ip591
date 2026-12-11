import {EV_LABEL} from '../config';
import {short} from '../lib/time';
import type {DayPair,DayState,EventItem} from '../types';
const cls=(k:string)=>k.startsWith('ЛК')?'lk':k.startsWith('ПЗ')?'pz':k==='ЛР'?'lr':'';
const LABEL:Record<DayState,string>={cancelled:'Отменена',moved:'Перенесена','moved-in':'Перенесена сюда',added:'Добавлена',changed:'Изменено'};
export const room=(r:string)=>!r?'':r.startsWith('к')?r:`ауд. ${r}`;
export function PairCard({p,g,badge}:{p?:DayPair;g?:1|2;badge?:EventItem}){
  const tag=g?<span className={`g g${g}`}>{g} подгр.</span>:null;
  if(!p)return <div className="p no">{tag}<div className="m">нет пары</div></div>;
  const off=p.state==='cancelled'||p.state==='moved';
  return <div className={`p ${cls(p.k)}${p.state?` x-${p.state}`:''}`}>{tag}
    {p.state&&<span className={`st-tag st-${p.state}`}>{LABEL[p.state]}</span>}
    <div className="t">{p.t}</div>
    <div className="m">{p.k&&<span className="k">{p.k}</span>}{[p.p,room(p.r)].filter(Boolean).join(' · ')}</div>
    {p.note&&<div className="m">{p.note}</div>}
    {badge&&!off&&<span className={`chip ev-${badge.type}`}>{EV_LABEL[badge.type]} · {short(badge.date)}</span>}</div>;
}
