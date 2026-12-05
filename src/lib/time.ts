import {TZ} from '../config';
import type {Anchor} from '../types';
export const DAY=864e5;
export const iso=(u:number)=>new Date(u).toISOString().slice(0,10);
export const dd=(u:number)=>iso(u).slice(8)+'.'+iso(u).slice(5,7);
export const fmt=(m:number)=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
export const dur=(m:number)=>m>=60?`${Math.floor(m/60)} ч ${m%60} мин`:`${m} мин`;
export interface Now{u:number;dow:number;min:number;mon:number}
export function nowMinsk():Now{
  const p=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const g=(k:string)=>+p.find(x=>x.type===k)!.value;
  const u=Date.UTC(g('year'),g('month')-1,g('day'));
  const dow=(new Date(u).getUTCDay()+6)%7+1;
  return {u,dow,min:g('hour')*60+g('minute'),mon:u-(dow-1)*DAY};
}
export function weekOf(monU:number,a:Anchor){
  const n=Math.round((monU-Date.parse(a.monday))/(7*DAY));
  return (((a.week-1+n)%4)+4)%4+1;
}
export const toMin=(s:string)=>{const [h,m]=s.split(':').map(Number);return h*60+m};
export const hhmm=(m:number)=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
export const short=(d:string)=>`${d.slice(8)}.${d.slice(5,7)}`;
