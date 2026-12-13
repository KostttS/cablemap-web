export const URL_BASE='https://gitazpqcxebisfslqvup.supabase.co';
const KEY='sb_publishable_AQzBgpCVRbVQbVoc5nRHhQ_5QlIi2C7';
let session=null;
export const $=id=>document.getElementById(id);
export function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;}
async function api(path,{method='GET',body,headers={}}={}){const h={apikey:KEY,'Content-Type':'application/json',...headers};if(session?.access_token)h.Authorization='Bearer '+session.access_token;const res=await fetch(URL_BASE+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});let data=null;try{data=await res.json()}catch{}if(!res.ok)throw new Error(data?.message||data?.error_description||data?.msg||'Request failed ('+res.status+')');return data;}
export async function login(email,password){session=await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});if(!session.access_token)throw new Error('Sign-in failed');return session.user;}
export function logout(){session=null;}
export function rest(path,opts){return api('/rest/v1/'+path,opts);}
export function rpc(name,body){return rest('rpc/'+name,{method:'POST',body});}
export function show(id,message,error=false){const x=$(id);x.hidden=false;x.textContent=message;x.classList.toggle('error',error);}
export function money(cents){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(cents/100);}
export function date(s){return s?new Date(s).toLocaleString(): '—';}
export function option(value,label){const e=el('option',label);e.value=value;return e;}
export async function patch(path,body){const data=await rest(path,{method:'PATCH',body,headers:{Prefer:'return=representation'}});if(!Array.isArray(data)||data.length!==1)throw new Error('Update not applied. Check permission.');return data[0];}
export function formValues(form){return Object.fromEntries(new FormData(form));}
