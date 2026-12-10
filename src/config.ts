import type {Anchor,EvType} from './types';
export const TZ='Europe/Minsk';
export const ANCHOR:Anchor={monday:'2026-11-30',week:2};
export const SLOTS:[number,number][]=[[480,580],[595,695],[735,835],[850,950],[980,1080]];
export const DAYS=['Пн','Вт','Ср','Чт','Пт','Сб'];
export const EV_LABEL:Record<EvType,string>={zachet:'Зачёт',dif:'Диф. зачёт',exam:'Экзамен',consult:'Консультация'};
export const LOGIN_DOMAIN='ip591.app';
