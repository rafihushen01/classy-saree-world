'use client';
import {useEffect,useState} from 'react';
export const getLang=()=>{try{return localStorage.getItem('csw-lang')==='bn'?'bn':'en'}catch{return 'en'}};
export const setLang=(l)=>{try{localStorage.setItem('csw-lang',l)}catch{};document.documentElement.lang=l==='bn'?'bn':'en';window.dispatchEvent(new CustomEvent('csw-lang',{detail:l}))};
export function useLang(){const [lang,setL]=useState('en');useEffect(()=>{setL(getLang());const h=e=>setL(e.detail||getLang());window.addEventListener('csw-lang',h);return()=>window.removeEventListener('csw-lang',h)},[]);return lang}
export const tr=(lang,en,bn)=>lang==='bn'?bn:en;
// Collection / colour names in Bangla script (proper nouns kept readable)
export const COL_BN={'All':'সব','Boutique Party':'বুটিক পার্টি','Katan Gadwal':'কাতান গাদোয়াল','Boutique Khaddi':'বুটিক খাদ্দি','Premium Imported':'প্রিমিয়াম ইমপোর্টেড','Budget Party':'বাজেট পার্টি','Wedding & Festive':'বিয়ে ও উৎসব'};
export const colName=(lang,c)=>lang==='bn'?(COL_BN[c]||c):c;
export const STATUS_BN={'Pending confirmation':'নিশ্চিতকরণ বাকি','Confirmed':'নিশ্চিত হয়েছে','Packed':'প্যাক করা হয়েছে','Dispatched':'পাঠানো হয়েছে','Out for delivery':'ডেলিভারিতে আছে','Delivered · COD paid':'ডেলিভারি সম্পন্ন','Cancelled':'বাতিল'};
export const statusName=(lang,s)=>lang==='bn'?(STATUS_BN[s]||s):s;
