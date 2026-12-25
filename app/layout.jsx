import './globals.css';
import Chrome from '../components/Chrome';
import {Playfair_Display,Manrope} from 'next/font/google';
const serif=Playfair_Display({subsets:['latin'],weight:['500','600','700'],style:['normal','italic'],variable:'--font-serif',display:'swap'});
const sans=Manrope({subsets:['latin'],weight:['400','500','600','700','800'],variable:'--font-sans',display:'swap'});
export const metadata={title:'Classy Saree World — Stay Stylish, Stay New',description:'Authentic imported sarees, retail & wholesale. Mirpur 10 showroom, cash on delivery all over Bangladesh.',icons:{icon:'/brand/logo.jpg'}};
export const viewport={width:'device-width',initialScale:1};
export default function RootLayout({children}){return(<html lang="en" className={`${serif.variable} ${sans.variable}`}><head><link rel="preload" as="image" href="/brand/hero.jpg" fetchPriority="high"/></head><body><Chrome>{children}</Chrome></body></html>)}
