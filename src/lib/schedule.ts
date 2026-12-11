import sessionRaw from '../data/session.json';
import raw from '../data/schedule.json';
import type {DayChange,DayPair,EventItem,Overrides,Pair} from '../types';
import {dur,fmt,short} from './time';
export const BUNDLED=raw.pairs as Pair[];
export const FALLBACK={pairs:BUNDLED};
export const UPDATED=raw.updated;
export const keyOf=(p:Pair)=>`${p.t}|${p.k}`;
export const subjectsOf=(pairs:Pair[])=>[...new Set(pairs.map(keyOf))].sort();
export function pairsFor(pairs:Pair[],week:number,day:number,date:string,ov:Overrides){
  return pairs.filter(p=>{
    if(p.d!==day||!p.w.includes(String(week)))return false;
    if((p.from&&date<p.from)||(p.to&&date>p.to))return false;
    const end=ov.endedFrom[keyOf(p)];
    return !(end&&date>=end);
  });
}
export const titlesOf=(pairs:Pair[])=>[...new Set(pairs.map(p=>p.t))].sort();
export const makeTeacherOf=(pairs:Pair[])=>(t:string)=>(pairs.find(p=>p.t===t&&p.k.startsWith('ЛК')&&p.p)??pairs.find(p=>p.t===t&&p.p))?.p??'';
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
export const CHANGES_FALLBACK={items:[] as DayChange[]};
export const isLive=(p:DayPair)=>p.state!=='cancelled'&&p.state!=='moved';
export function dayPairs(pairs:Pair[],chs:DayChange[],week:number,day:number,date:string,ov:Overrides):DayPair[]{
  const byId=new Map(pairs.map(p=>[p.id,p]));
  const out:DayPair[]=[];
  const tail=(c:DayChange)=>c.note?` · ${c.note}`:'';
  for(const p of pairsFor(pairs,week,day,date,ov)){
    const c=chs.find(x=>x.date===date&&x.pairId===p.id);
    if(!c)out.push(p);
    else if(c.kind==='cancel')out.push({...p,state:'cancelled',note:c.note});
    else if(c.kind==='move')out.push({...p,state:'moved',note:(c.toDate&&c.toDate!==date?`Перенесена на ${short(c.toDate)}, ${c.toSlot}-я пара`:`Перенесена на ${c.toSlot}-ю пару`)+tail(c)});
    else out.push({...p,r:c.room??p.r,p:c.teacher??p.p,state:'changed',note:c.note});
  }
  for(const c of chs){
    if(c.kind==='move'&&(c.toDate??c.date)===date&&c.pairId&&c.toSlot){
      const o=byId.get(c.pairId);
      if(o)out.push({...o,s:c.toSlot,d:day,state:'moved-in',note:(c.date===date?`Перенесена с ${o.s}-й пары`:`Перенесена с ${short(c.date)}`)+tail(c)});
    }
    if(c.kind==='add'&&c.date===date&&c.add)out.push({id:'x'+c.id,d:day,w:'1234',...c.add,state:'added',note:c.note});
  }
  return out;
}
