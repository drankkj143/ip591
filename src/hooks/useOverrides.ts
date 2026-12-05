import {useCallback,useEffect,useState} from 'react';
import type {Overrides} from '../types';
import {useStored} from './useStored';
const EMPTY:Overrides={endedFrom:{}};
export function useOverrides(){
  const [remote,setRemote]=useState<Overrides|null>(null);
  const [local,setLocal]=useStored<Overrides>('ov',EMPTY);
  const [error,setError]=useState('');
  const load=useCallback(()=>{
    fetch('/api/overrides').then(r=>r.ok?r.json():Promise.reject()).then(j=>setRemote({endedFrom:{},...j})).catch(()=>setRemote(null));
  },[]);
  useEffect(()=>{load();const t=setInterval(load,60000);return()=>clearInterval(t)},[load]);
  const merged=remote??local;
  const save=async(next:Overrides,password:string)=>{
    if(!remote){setLocal(next);return}
    setRemote(next);
    const r=await fetch('/api/overrides',{method:'PUT',headers:{'content-type':'application/json',authorization:`Bearer ${password}`},body:JSON.stringify(next)});
    if(r.ok)setError('');else{setError(r.status===401?'Неверный пароль':'Не удалось сохранить');load()}
  };
  return {merged,save,error,shared:remote!==null};
}
