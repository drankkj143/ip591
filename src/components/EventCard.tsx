import {EV_LABEL} from '../config';
import type {EventItem} from '../types';
import {room} from './PairCard';
export function EventCard({e,teacher}:{e:EventItem;teacher:string}){
  return <div className={`p ev ev-${e.type}`}>
    {e.g>0&&<span className={`g g${e.g}`}>{e.g} подгр.</span>}
    <div className="t">{EV_LABEL[e.type]} · {e.subject}</div>
    <div className="m">{[teacher,room(e.room),e.note].filter(Boolean).join(' · ')}</div>
  </div>;
}
