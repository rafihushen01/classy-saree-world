import './globals.css';
import Chrome from '../components/Chrome';
export const metadata={title:'Classy Saree World — Stay Stylish, Stay New',description:'Authentic imported sarees, retail & wholesale. Mirpur 10 showroom, cash on delivery all over Bangladesh.',icons:{icon:'/brand/logo.jpg'}};
export const viewport={width:'device-width',initialScale:1};
export default function RootLayout({children}){return(<html lang="en"><body><Chrome>{children}</Chrome></body></html>)}
