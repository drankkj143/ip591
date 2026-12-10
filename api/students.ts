// Vercel Function: управление учётными записями (только суперадмин). Использует секретный ключ Supabase.
import {createClient} from '@supabase/supabase-js';
import {randomInt} from 'node:crypto';
const URL_=process.env.VITE_SUPABASE_URL as string,KEY=process.env.SUPABASE_SECRET_KEY as string;
const DOMAIN=process.env.LOGIN_DOMAIN??'ip591.app';
const json=(b:unknown,status=200)=>new Response(JSON.stringify(b),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
const ALPHA='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const genPassword=()=>Array.from({length:10},()=>ALPHA[randomInt(ALPHA.length)]).join('');
const grp=(v:unknown)=>[1,2].includes(Number(v))?Number(v):null;
export async function POST(req:Request){
  if(!URL_||!KEY)return json({error:'Не настроены переменные Supabase'},503);
  const sb=createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const token=(req.headers.get('authorization')??'').replace(/^Bearer /,'');
  const {data:u}=await sb.auth.getUser(token);
  if(!u.user)return json({error:'Нужно войти'},401);
  const {data:me}=await sb.from('profiles').select('role').eq('id',u.user.id).single();
  if(me?.role!=='superadmin')return json({error:'Только суперадмин'},403);
  const b=await req.json();
  if(b.action==='create'){
    const login=String(b.login??'').trim().toLowerCase(),name=String(b.full_name??'').trim();
    if(!/^[a-z0-9._-]{3,30}$/.test(login)||!name)return json({error:'Логин: латиница, цифры, 3–30 символов; ФИО обязательно'},400);
    const password=genPassword();
    const {data,error}=await sb.auth.admin.createUser({email:`${login}@${DOMAIN}`,password,email_confirm:true});
    if(error||!data.user)return json({error:error?.message??'Не удалось создать'},400);
    const {error:e2}=await sb.from('profiles').insert({id:data.user.id,login,full_name:name,role:b.role==='admin'?'admin':'student',subgroup:grp(b.subgroup),eng_group:grp(b.eng_group)});
    if(e2){await sb.auth.admin.deleteUser(data.user.id);return json({error:e2.message},400)}
    return json({login,password});
  }
  const id=String(b.id??'');
  if(b.action==='reset'){
    const password=genPassword();
    const {error}=await sb.auth.admin.updateUserById(id,{password});
    if(error)return json({error:error.message},400);
    await sb.from('profiles').update({must_change_password:true}).eq('id',id);
    return json({password});
  }
  if(b.action==='delete'){
    if(id===u.user.id)return json({error:'Себя удалить нельзя'},400);
    const {error}=await sb.auth.admin.deleteUser(id);
    return error?json({error:error.message},400):json({ok:true});
  }
  return json({error:'Неизвестное действие'},400);
}
