import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const url=process.env.SCHEDULE_URL;
if(!url)throw new Error('Задай SCHEDULE_URL — ссылку на PDF расписания');
const res=await fetch(url);
if(!res.ok)throw new Error(`HTTP ${res.status}`);
const buf=Buffer.from(await res.arrayBuffer());
const hash=createHash('sha256').update(buf).digest('hex');
await mkdir('data',{recursive:true});
const prev=await readFile('data/last.sha256','utf8').catch(()=>'');
if(prev===hash){console.log('Без изменений');process.exit(0)}
await writeFile('data/latest.pdf',buf);
await writeFile('data/last.sha256',hash);
// Следующий шаг: разобрать data/latest.pdf по линиям таблицы и записать src/data/schedule.json
console.log('Файл расписания обновился',hash);
