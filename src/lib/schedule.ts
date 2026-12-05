import raw from '../data/schedule.json';
import {SLOTS} from '../config';
import type {Overrides,Pair} from '../types';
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
export function status(slots:number[],isToday:boolean,min:number){
  if(!slots.length)return {title:'Занятий нет',sub:''};
  const f=SLOTS[slots[0]-1][0],l=SLOTS[slots[slots.length-1]-1][1];
  if(!isToday)return {title:`${slots.length} пар · ${fmt(f)}–${fmt(l)}`,sub:''};
  const sub=`Начало первой пары в ${fmt(f)} · конец последней в ${fmt(l)}`;
  if(min<f)return {title:`Первая пара через ${dur(f-min)}`,sub};
  if(min>=l)return {title:'На сегодня пары закончились',sub};
  const k=slots.find(s=>min>=SLOTS[s-1][0]&&min<SLOTS[s-1][1]);
  if(k)return {title:`Идёт ${k}-я пара · до конца ${dur(SLOTS[k-1][1]-min)}`,sub};
  const q=slots.find(s=>SLOTS[s-1][0]>min)!;
  return {title:`Перерыв · ${q}-я пара через ${dur(SLOTS[q-1][0]-min)}`,sub};
}
