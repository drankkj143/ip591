export interface Pair{d:number;s:number;w:string;t:string;k:string;p:string;r:string;g:0|1|2}
export interface Anchor{monday:string;week:number}
export type EvType='zachet'|'dif'|'exam'|'consult';
export interface EventItem{id:string;subject:string;type:EvType;date:string;start:string;end:string;room:string;note:string;g:0|1|2;teacher?:string}
export interface Overrides{endedFrom:Record<string,string>;anchor?:Anchor;events?:EventItem[]}
export type Role='student'|'admin'|'superadmin';
export interface Profile{id:string;login:string;full_name:string;role:Role;subgroup:1|2|null;eng_group:1|2|null;must_change_password:boolean}
