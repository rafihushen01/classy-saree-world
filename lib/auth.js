'use client';
// Persistent session: JWT + profile saved in localStorage (survives browser restart).
// Admin role -> Open dashboard; customer role -> profile/orders/wishlist only.
const API='https://classy-saree-world-api.rafikhan.workers.dev';
export const decodeJwt=t=>{try{const p=t.split('.')[1];if(!p)return null;return JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/')))}catch{return null}};
export function getSession(){
  try{
    let token=localStorage.getItem('csw-token');
    let s=JSON.parse(localStorage.getItem('csw-session')||'null');
    // migrate old sessionStorage admin login to persistent storage
    if(!s&&sessionStorage.getItem('csw-admin')==='1'){
      token=sessionStorage.getItem('csw-token')||token;
      s={role:'admin',email:'admin@classysareeworld.com',name:'Admin'};
      if(token)localStorage.setItem('csw-token',token);
      localStorage.setItem('csw-session',JSON.stringify(s));
    }
    if(!s)return null;
    const claims=token?decodeJwt(token):null;
    if(claims?.exp&&claims.exp*1000<Date.now()){signOut();return null}
    return {...s,role:claims?.role||s.role,email:claims?.email||s.email,name:claims?.name||s.name,token};
  }catch{return null}
}
export function saveSession(token,user){
  try{
    if(token)localStorage.setItem('csw-token',token);else localStorage.removeItem('csw-token');
    localStorage.setItem('csw-session',JSON.stringify(user));
    sessionStorage.removeItem('csw-admin');sessionStorage.removeItem('csw-token');
    window.dispatchEvent(new Event('csw-auth'));
  }catch{}
}
export function signOut(){
  try{['csw-token','csw-session'].forEach(k=>localStorage.removeItem(k));
  ['csw-admin','csw-token'].forEach(k=>sessionStorage.removeItem(k));
  window.dispatchEvent(new Event('csw-auth'))}catch{}
}
export async function authRequest(path,body){
  const r=await fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.token)throw new Error(d.error||'Sign in failed');
  saveSession(d.token,d.user);
  return d;
}
