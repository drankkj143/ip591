import {useCallback,useState} from 'react';
export function useStored<T>(key:string,init:T):[T,(v:T)=>void]{
  const [v,set]=useState<T>(()=>{try{const s=localStorage.getItem(key);return s?JSON.parse(s) as T:init}catch{return init}});
  const save=useCallback((x:T)=>{set(x);try{localStorage.setItem(key,JSON.stringify(x))}catch{/* storage unavailable */}},[key]);
  return [v,save];
}
