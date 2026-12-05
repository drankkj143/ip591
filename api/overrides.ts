// Vercel Function: общие правки расписания (хранятся в Upstash Redis)
const URL_=process.env.KV_REST_API_URL??process.env.UPSTASH_REDIS_REST_URL;
const TOKEN=process.env.KV_REST_API_TOKEN??process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY='overrides';
async function redis(cmd:string[]){
  const r=await fetch(URL_!,{method:'POST',headers:{Authorization:`Bearer ${TOKEN}`},body:JSON.stringify(cmd)});
  if(!r.ok)throw new Error('redis');
  return (await r.json()).result as string|null;
}
const json=(b:unknown,status=200)=>new Response(JSON.stringify(b),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
export async function GET(){
  if(!URL_||!TOKEN)return json({error:'storage not configured'},503);
  const v=await redis(['GET',KEY]);
  return json(v?JSON.parse(v):{endedFrom:{}});
}
export async function PUT(req:Request){
  const pw=process.env.ADMIN_PASSWORD;
  if(!pw||req.headers.get('authorization')!==`Bearer ${pw}`)return json({error:'unauthorized'},401);
  if(!URL_||!TOKEN)return json({error:'storage not configured'},503);
  const b=await req.json();
  if(!b||typeof b.endedFrom!=='object')return json({error:'bad body'},400);
  const endedFrom=Object.fromEntries(Object.entries(b.endedFrom as Record<string,unknown>).filter(([,v])=>typeof v==='string'&&(v as string).length<=10));
  await redis(['SET',KEY,JSON.stringify({endedFrom,anchor:b.anchor})]);
  return json({ok:true});
}
