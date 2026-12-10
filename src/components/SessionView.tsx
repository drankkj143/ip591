import type {EventItem} from '../types';
import {DAY} from '../lib/time';
import {EventCard} from './EventCard';
const fmtD=new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'});
const when=(n:number)=>n<=0?'сегодня':n===1?'завтра':`через ${n} ${n%10===1&&n%100!==11?'день':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дня':'дней'}`;
export function SessionView({events,today,teacherOf}:{events:EventItem[];today:string;teacherOf:(t:string)=>string}){
  const up=events.filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start));
  if(!up.length)return <div className="empty">Событий сессии пока нет. Добавь их в админке: #admin → «Зачёты и экзамены».</div>;
  return <>{[...new Set(up.map(e=>e.date))].map(d=><section key={d}>
    <div className="sd">{fmtD.format(Date.parse(d))}<small>{when(Math.round((Date.parse(d)-Date.parse(today))/DAY))}</small></div>
    <div className="cards">{up.filter(e=>e.date===d).map(e=><div className="srow" key={e.id}><span className="stm">{e.start}</span>
      <EventCard e={e} teacher={e.teacher||teacherOf(e.subject)}/></div>)}</div>
  </section>)}</>;
}
