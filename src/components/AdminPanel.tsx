import {SUBJECTS} from '../lib/schedule';
import {useStored} from '../hooks/useStored';
import type {Overrides} from '../types';
interface Props{ov:Overrides;save:(o:Overrides,pw:string)=>void;shared:boolean;error:string;monday:string}
export function AdminPanel({ov,save,shared,error,monday}:Props){
  const [pw,setPw]=useStored('adm-pw','');
  const setEnd=(k:string,v:string)=>save({...ov,endedFrom:{...ov.endedFrom,[k]:v}},pw);
  return <div className="adm">
    <h2>Админ-панель <button onClick={()=>{location.hash=''}}>Закрыть</button></h2>
    <div className="it"><span>{shared?'Правки сразу видят все':'Локальный режим: правки только у тебя'}</span>
      <input type="password" placeholder="пароль" value={pw} onChange={e=>setPw(e.target.value)}/></div>
    {error&&<div className="it"><b>{error}</b></div>}
    <div className="it"><span>Сейчас идёт неделя №</span><span>{[1,2,3,4].map(w=><button key={w} onClick={()=>save({...ov,anchor:{monday,week:w}},pw)}>{w}</button>)}</span></div>
    <div className="it"><b>Предмет закончился с даты</b><span></span></div>
    {SUBJECTS.map(k=><div className="it" key={k}>
      <span>{k.replace('|',' · ').replace(/ · $/,'')}</span>
      <span><input type="date" value={ov.endedFrom[k]||''} onChange={e=>setEnd(k,e.target.value)}/>
      {ov.endedFrom[k]&&<button onClick={()=>setEnd(k,'')}>Вернуть</button>}</span></div>)}
  </div>;
}
