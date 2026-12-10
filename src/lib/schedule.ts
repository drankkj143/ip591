import sessionRaw from '../data/session.json';
import raw from '../data/schedule.json';
import type {EventItem,Overrides,Pair} from '../types';
import {dur,fmt} from './time';
export const PAIRS=raw.pairs as Pair[];
export const UPDATED=raw.updated;
export const keyOf=(p:Pair)=>`${p.t}|${p.k}`;
export const SUBJECTS=[...new Set(PAIRS.map(keyOf))].sort();
export function pairsFor(week:number,day:number,date:string,ov:Overrides){
  return PAIRS.filter(p=>{
    if(p.d!==day||!p.w.includes(String(week)))return false;
    const end=ov.endedFrom[keyOf(p)];
    return !(end&&date>=end);
  });
}
export const TITLES=[...new Set(PAIRS.map(p=>p.t))].sort();
export const teacherOf=(t:string)=>(PAIRS.find(p=>p.t===t&&p.k.startsWith('ЛК')&&p.p)??PAIRS.find(p=>p.t===t&&p.p))?.p??'';
export const eventsOn=(ev:EventItem[],date:string)=>ev.filter(e=>e.date===date).sort((a,b)=>a.start.localeCompare(b.start));
export const badgeFor=(ev:EventItem[],title:string,today:string)=>ev.filter(e=>e.subject===title&&e.type!=='consult'&&e.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0];
export interface Span{b:number;e:number;label:string}
export function status(spans:Span[],isToday:boolean,min:number){
  const s=[...spans].sort((x,y)=>x.b-y.b);
  if(!s.length)return {title:'Занятий нет',sub:''};
  const f=s[0].b,l=Math.max(...s.map(x=>x.e));
  if(!isToday)return {title:`${fmt(f)}–${fmt(l)}`,sub:''};
  const sub=`Начало в ${fmt(f)} · конец в ${fmt(l)}`;
  if(min<f)return {title:`Первое занятие через ${dur(f-min)}`,sub};
  if(min>=l)return {title:'На сегодня всё',sub};
  const c=s.find(x=>min>=x.b&&min<x.e);
  if(c)return {title:`Сейчас: ${c.label} · ещё ${dur(c.e-min)}`,sub};
  const n=s.find(x=>x.b>min)!;
  return {title:`Перерыв · ${n.label} через ${dur(n.b-min)}`,sub};
}
export const SESSION=sessionRaw.events as unknown as EventItem[];
