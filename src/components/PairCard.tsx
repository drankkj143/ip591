import type {Pair} from '../types';
const cls=(k:string)=>k.startsWith('ЛК')?'lk':k.startsWith('ПЗ')?'pz':k==='ЛР'?'lr':'';
const room=(r:string)=>!r?'':r.startsWith('к')?r:`ауд. ${r}`;
export function PairCard({p,g}:{p?:Pair;g?:1|2}){
  const tag=g?<span className={`g g${g}`}>{g} подгр.</span>:null;
  if(!p)return <div className="p no">{tag}<div className="m">нет пары</div></div>;
  return <div className={`p ${cls(p.k)}`}>{tag}<div className="t">{p.t}</div>
    <div className="m">{p.k&&<span className="k">{p.k}</span>}{[p.p,room(p.r)].filter(Boolean).join(' · ')}</div></div>;
}
