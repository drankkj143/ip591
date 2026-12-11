import {useEffect,useState} from 'react';
import {ANCHOR,DAYS,EV_LABEL,SLOTS} from './config';
import {DayView} from './components/DayView';
import {AdminPanel} from './components/AdminPanel';
import {SessionView} from './components/SessionView';
import {ChangePassword,LoginPanel} from './components/LoginPanel';
import {useAuth} from './hooks/useAuth';
import {useOverrides} from './hooks/useOverrides';
import {DAY,iso,nowMinsk,toMin,weekOf} from './lib/time';
import {FALLBACK,UPDATED,badgeFor,eventsOn,makeTeacherOf,status,CHANGES_FALLBACK,dayPairs,isLive} from './lib/schedule';
import {useSetting} from './hooks/useSetting';
import type {Span} from './lib/schedule';
const fullDate=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
export default function App(){
  const [,tick]=useState(0);
  const {merged,save,error,shared,saving:savingOv}=useOverrides();
  const sch=useSetting('schedule',FALLBACK);
  const chg=useSetting('changes',CHANGES_FALLBACK);
  const chs=chg.value.items;
  const allPairs=sch.value.pairs,teacherOf=makeTeacherOf(allPairs),saving=savingOv||sch.saving||chg.saving;
  const auth=useAuth();
  const [login,setLogin]=useState(false);
  const isAdmin=auth.profile?.role==='admin'||auth.profile?.role==='superadmin';
  const [hash,setHash]=useState(location.hash);
  const [view,setView]=useState<'sched'|'session'>('sched');
  const n=nowMinsk(),cur=weekOf(n.mon,merged.anchor??ANCHOR);
  const [wk,setWk]=useState(n.dow===7?cur%4+1:cur);
  const [dy,setDy]=useState(n.dow===7?1:n.dow);
  useEffect(()=>{
    const t=setInterval(()=>tick(x=>x+1),30000),h=()=>setHash(location.hash);
    addEventListener('hashchange',h);
    return()=>{clearInterval(t);removeEventListener('hashchange',h)};
  },[]);
  const off=((wk-cur+4)%4)*7*DAY,date=(d:number)=>n.mon+off+(d-1)*DAY;
  const isToday=wk===cur&&dy===n.dow;
  const all=merged.events??[],day=iso(date(dy));
  const pairs=dayPairs(allPairs,chs,wk,dy,day,merged),events=eventsOn(all,day);
  const spans:Span[]=[...new Set(pairs.filter(isLive).map(p=>p.s))].map(s=>({b:SLOTS[s-1][0],e:SLOTS[s-1][1],label:`${s}-я пара`})).concat(events.map(v=>({b:toMin(v.start),e:toMin(v.end),label:EV_LABEL[v.type].toLowerCase()})));
  const st=status(spans,isToday,n.min),today=iso(n.u);
  return <div className="w">
    {saving&&<div className="progress"/>}
    <header><b>ИП-591</b><span>2 курс · Академия связи</span><nav><button className={view==='sched'?'on':''} onClick={()=>setView('sched')}>Расписание</button><button className={view==='session'?'on':''} onClick={()=>setView('session')}>Сессия</button></nav>{(isAdmin||!auth.enabled)&&<button className="acc" onClick={()=>{location.hash=hash==='#admin'?'':'#admin'}}>Админ</button>}{auth.enabled&&<button className="acc" onClick={()=>auth.session?auth.signOut():setLogin(true)}>{auth.session?'Выйти':'Войти'}</button>}</header>
    {view==='session'?<SessionView events={all} today={today} teacherOf={teacherOf}/>:<>
    <div className="top">
      <div className="seg">{[1,2,3,4].map(i=><button key={i} className={(i===wk?'on ':'')+(i===cur?'cur':'')} onClick={()=>setWk(i)}>Неделя {i}</button>)}</div>
      <div className="days">{DAYS.map((x,i)=><button key={x} className={(i+1===dy?'on ':'')+(wk===cur&&i+1===n.dow?'cur':'')} onClick={()=>setDy(i+1)}><small>{x}</small>{iso(date(i+1)).slice(8)}</button>)}</div>
    </div>
    <h1 className="dh">{fullDate.format(date(dy))}</h1>
    <div className="st"><b>{st.title}</b>{st.sub&&<div>{st.sub}</div>}</div>
    <DayView pairs={pairs} events={events} teacherOf={teacherOf} badge={t=>badgeFor(all,t,today)} isToday={isToday} min={n.min}/></>}
    <div className="ft">Время по Минску · файл академии от {UPDATED} · подгруппы в лабораторных: левая колонка файла — 1, правая — 2</div>
    {hash==='#admin'&&(!auth.enabled||isAdmin
      ?<AdminPanel ov={merged} save={save} shared={shared} error={error||sch.error||chg.error} monday={iso(n.mon)} token={auth.session?.access_token??''} isSuper={auth.profile?.role==='superadmin'} authOn={auth.enabled} saving={saving} pairs={allPairs} savePairs={p=>sch.save({pairs:p})} chs={chs} saveChs={items=>chg.save({items})} anchor={merged.anchor??ANCHOR} today={today}/>
      :auth.ready&&(auth.session
        ?<div className="adm"><h2>Админ-панель <button onClick={()=>{location.hash=''}}>Закрыть</button></h2><div className="it">Нужны права админа.</div></div>
        :<LoginPanel signIn={auth.signIn} onClose={()=>{location.hash=''}}/>))}
    {login&&!auth.session&&<LoginPanel signIn={auth.signIn} onClose={()=>setLogin(false)}/>}
    {auth.profile?.must_change_password&&<ChangePassword change={auth.changePassword}/>}
  </div>;
}
