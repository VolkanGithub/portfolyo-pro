import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  return (
    // HATA: bg-neutral-950 (Bu renk canvas'ı kapatıyor!)
    // ÇÖZÜM: bg-transparent yapıyoruz.
    // relative: z-index sıralamasına girmesi için.
    <div className="relative flex min-h-screen flex-col bg-transparent text-white font-sans antialiased">
      
      <Navbar />

      <main className="flex-1 pt-16">
        <Outlet /> 
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-gray-600">
        <p>© 2026 Mimar & Alfred Engineering. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default MainLayout;