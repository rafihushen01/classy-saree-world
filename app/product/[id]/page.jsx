import {notFound} from 'next/navigation';
import {products,byId,similar} from '../../../lib/catalog';
import ProductView from '../../../components/ProductView';
export function generateStaticParams(){return products.map(p=>({id:String(p.id)}))}
export function generateMetadata({params}){const p=byId(params.id);if(!p)return{};
  return{title:`${p.name} (${p.sku}) — Classy Saree World`,
  description:`${p.collection} saree in ${p.color}. Authentic imported, retail & wholesale, cash on delivery all over Bangladesh. Mirpur 10 showroom.`,
  openGraph:{title:`${p.name} (${p.sku}) — Classy Saree World`,images:[p.img]}};}
export default function Page({params}){const p=byId(params.id);if(!p)notFound();
  return <ProductView p={p} similar={similar(p,8)}/>;}
