import {useState} from 'react';
export function LoginPanel({signIn,onClose}:{signIn:(l:string,p:string)=>Promise<string>;onClose:()=>void}){
  const [l,setL]=useState(''),[p,setP]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  const go=async()=>{setBusy(true);const e=await signIn(l,p);setBusy(false);setErr(e);if(!e)onClose()};
  return <div className="adm"><h2>Вход <button onClick={onClose}>Закрыть</button></h2>
    <div className="fm">
      <input placeholder="Логин" autoComplete="username" autoCapitalize="none" value={l} onChange={e=>setL(e.target.value)}/>
      <input type="password" placeholder="Пароль" autoComplete="current-password" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')go()}}/>
      {err&&<span className="mu">{err}</span>}
      <button disabled={busy} onClick={go}>Войти</button>
    </div></div>;
}
export function ChangePassword({change}:{change:(p:string)=>Promise<string>}){
  const [a,setA]=useState(''),[b,setB]=useState(''),[err,setErr]=useState('');
  const go=async()=>{
    if(a.length<8)return setErr('Минимум 8 символов');
    if(a!==b)return setErr('Пароли не совпадают');
    setErr(await change(a));
  };
  return <div className="adm"><h2>Придумай свой пароль</h2>
    <div className="fm">
      <input type="password" placeholder="Новый пароль" autoComplete="new-password" value={a} onChange={e=>setA(e.target.value)}/>
      <input type="password" placeholder="Ещё раз" autoComplete="new-password" value={b} onChange={e=>setB(e.target.value)}/>
      {err&&<span className="mu">{err}</span>}
      <button onClick={go}>Сохранить</button>
    </div></div>;
}
