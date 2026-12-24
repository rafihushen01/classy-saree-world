import products from '../data/products.json';
export const WA='8801334996622';
export const wa=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const COLLECTIONS=['All','Boutique Party','Katan Gadwal','Boutique Khaddi','Premium Imported','Budget Party','Wedding & Festive'];
export {products};
export const byId=(id)=>products.find(p=>String(p.id)===String(id));
export function similar(p,n=8){
  const score=(x)=>(x.collection===p.collection?4:0)+(x.name===p.name?3:0)+(x.color===p.color?2:0);
  return products.filter(x=>x.id!==p.id).sort((a,b)=>score(b)-score(a)||a.id-b.id).slice(0,n);
}
const DETAIL={
 'Boutique Party':{fabric:'Premium boutique party fabric with rich woven/embroidered finish',occasion:'Party, reception, evening events',blouse:'Matching blouse piece included (confirm on WhatsApp)',work:'Boutique finishing with detailed border & anchal'},
 'Katan Gadwal':{fabric:'Katan silk-blend Gadwal weave',occasion:'Wedding, holud, festive & formal wear',blouse:'Contrast/matching blouse piece (confirm on WhatsApp)',work:'Traditional Gadwal border with rich zari-look anchal'},
 'Boutique Khaddi':{fabric:'Soft khaddi weave, comfortable drape',occasion:'Daily elegance, office, small gatherings',blouse:'Matching blouse piece included (confirm on WhatsApp)',work:'Khaddi texture with woven border detail'},
 'Premium Imported':{fabric:'Authentic imported premium fabric',occasion:'Special occasions & premium gifting',blouse:'Blouse piece as per design (confirm on WhatsApp)',work:'Imported finishing, rich colour & fall'},
 'Budget Party':{fabric:'Party fabric with festive shine',occasion:'Party & festive wear on a smart budget',blouse:'Matching blouse piece included (confirm on WhatsApp)',work:'Festive border with party-ready drape'},
 'Wedding & Festive':{fabric:'Rich festive fabric with bridal-worthy fall',occasion:'Wedding, reception, Eid & grand festive days',blouse:'Blouse piece as per design (confirm on WhatsApp)',work:'Heavy festive border & statement anchal'},
};
export const detail=(p)=>DETAIL[p.collection]||DETAIL['Premium Imported'];
export const swatch=(c)=>({'Crimson Red':'#9b1b30','Amber Orange':'#d97c1e','Sky Blue':'#7db8dd','Teal':'#0f766e','Royal Blue':'#1e40af','Golden Yellow':'#d9a514','Royal Purple':'#5b2a86','Emerald Green':'#047857'}[c]||'#a9852c');
