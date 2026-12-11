import {useCallback,useEffect,useRef,useState} from 'react';
import {supabase} from '../lib/supabase';
import {useStored} from './useStored';
// Общая настройка из таблицы settings: читается всеми, пишут только админы (правила в базе).
export function useSetting<T>(key:string,fallback:T){
  const [remote,setRemote]=useState<T|null>(null);
  const [local,setLocal]=useStored<T>('s:'+key,fallback);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  const busy=useRef(false);
  const load=useCallback(async()=>{
    if(!supabase||busy.current)return;
    const {data,error:e}=await supabase.from('settings').select('value').eq('key',key).maybeSingle();
    if(busy.current)return;
    if(e){setRemote(null);return}
    setRemote(data?(data.value as T):fallback);
  },[key,fallback]);
  useEffect(()=>{load();const t=setInterval(load,60000);return()=>clearInterval(t)},[load]);
  const save=async(next:T)=>{
    if(!supabase||remote===null){setLocal(next);return}
    busy.current=true;setSaving(true);setRemote(next);
    try{
      const {error:e}=await supabase.from('settings').upsert({key,value:next as never,updated_at:new Date().toISOString()});
      busy.current=false;
      if(e){setError('Не удалось сохранить: нужны права админа');await load()}else setError('');
    }catch{
      busy.current=false;setError('Нет связи с сервером');await load();
    }finally{busy.current=false;setSaving(false)}
  };
  return {value:remote??local,save,error,shared:remote!==null,saving};
}
