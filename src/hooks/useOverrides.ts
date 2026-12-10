import {useCallback,useEffect,useState} from 'react';
import {supabase} from '../lib/supabase';
import type {Overrides} from '../types';
import {useStored} from './useStored';
const EMPTY:Overrides={endedFrom:{}};
export function useOverrides(){
  const [remote,setRemote]=useState<Overrides|null>(null);
  const [local,setLocal]=useStored<Overrides>('ov',EMPTY);
  const [error,setError]=useState('');
  const load=useCallback(async()=>{
    if(!supabase)return;
    const {data,error:e}=await supabase.from('settings').select('value').eq('key','overrides').maybeSingle();
    if(e||!data){setRemote(null);return}
    const v=data.value as Partial<Overrides>;
    setRemote({...v,endedFrom:v.endedFrom??{}});
  },[]);
  useEffect(()=>{load();const t=setInterval(load,60000);return()=>clearInterval(t)},[load]);
  const save=async(next:Overrides)=>{
    if(!supabase||!remote){setLocal(next);return}
    setRemote(next);
    const {error:e}=await supabase.from('settings').upsert({key:'overrides',value:next,updated_at:new Date().toISOString()});
    if(e){setError('Не удалось сохранить: нужны права админа');load()}else setError('');
  };
  return {merged:remote??local,save,error,shared:remote!==null};
}
