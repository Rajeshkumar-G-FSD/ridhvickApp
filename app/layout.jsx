import './globals.css';import Header from '../components/Header';import Footer from '../components/Footer';
export const metadata={title:'RIDHVICK APPARELS | Complete Apparel Solutions',description:'School uniforms, corporate wear, industrial workwear, branded fabrics, T-shirts and sportswear.'};
export default function RootLayout({children}){return <html lang="en"><body><Header/>{children}<Footer/></body></html>}
