import {useCallback,useEffect,useState} from 'react';
import type {Session} from '@supabase/supabase-js';
import {LOGIN_DOMAIN} from '../config';
import {supabase} from '../lib/supabase';
import type {Profile} from '../types';
export function useAuth(){
  const [session,setSession]=useState<Session|null>(null);
  const [profile,setProfile]=useState<Profile|null>(null);
  const [ready,setReady]=useState(!supabase);
  const loadProfile=useCallback(async(s:Session|null)=>{
    if(!supabase||!s){setProfile(null);return}
    const {data}=await supabase.from('profiles').select('*').eq('id',s.user.id).maybeSingle();
    setProfile((data as Profile|null)??null);
  },[]);
  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>{setSession(data.session);loadProfile(data.session).finally(()=>setReady(true))});
    const {data:sub}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s);setTimeout(()=>loadProfile(s),0)});
    return()=>sub.subscription.unsubscribe();
  },[loadProfile]);
  const signIn=async(login:string,password:string)=>{
    if(!supabase)return 'Сервер не подключён';
    const {error}=await supabase.auth.signInWithPassword({email:`${login.trim().toLowerCase()}@${LOGIN_DOMAIN}`,password});
    return error?'Неверный логин или пароль':'';
  };
  const signOut=()=>{supabase?.auth.signOut()};
  const changePassword=async(password:string)=>{
    if(!supabase)return 'Сервер не подключён';
    const {error}=await supabase.auth.updateUser({password});
    if(error)return error.message;
    await supabase.rpc('password_changed');
    await loadProfile(session);
    return '';
  };
  return {session,profile,ready,signIn,signOut,changePassword,enabled:!!supabase};
}
