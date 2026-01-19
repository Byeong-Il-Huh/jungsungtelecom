
import React from 'react';
import { Home, ShoppingBag, MessageSquare, Info, Smartphone, Settings, PhoneCall } from 'lucide-react';
import { ViewType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const Logo: React.FC = () => (
  <div className="flex items-center gap-3 group">
    <div className="relative w-11 h-11 bg-gradient-to-tr from-blue-700 via-blue-600 to-blue-400 rounded-2xl flex items-center justify-center text-white shadow-xl group-hover:shadow-blue-500/40 transition-all duration-500 group-hover:rotate-6">
      <div className="absolute inset-0 bg-white/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative z-10 font-black text-xl italic tracking-tighter">
        <span className="text-white">J</span>
        <span className="text-blue-200 -ml-1">S</span>
      </div>
      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-md">
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
      </div>
    </div>
    <div className="flex flex-col">
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-black text-slate-900 tracking-tighter leading-none break-keep">정성</span>
        <div className="h-4 w-px bg-slate-200" />
        <span className="text-[11px] font-black text-blue-600 tracking-widest uppercase leading-none drop-shadow-sm">Telecom</span>
      </div>
      <span className="text-[10px] font-bold text-slate-400 tracking-tight leading-none mt-1.5 break-keep">우리 동네 정직한 휴대폰 성지</span>
    </div>
  </div>
);

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const navItems = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'shop', label: '시세표', icon: ShoppingBag },
    { id: 'ai', label: 'AI상담', icon: MessageSquare },
    { id: 'support', label: '정보', icon: Info },
  ];

  return (
    <div className="flex flex-col min-h-screen pb-24 md:pb-0 md:pt-20 bg-slate-50">
      {/* Header - Fixed */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-white/95 backdrop-blur-xl border-b border-slate-100 z-50 flex items-center justify-between px-4 md:px-8 shadow-sm">
        <div className="cursor-pointer shrink-0" onClick={() => onViewChange('home')}>
          <Logo />
        </div>
        
        <nav className="hidden md:flex items-center gap-8 lg:gap-10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className={`text-base font-black transition-all ${
                activeView === item.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-6">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Master Direct</span>
            <span className="text-sm md:text-base font-black text-slate-900">032-246-0820</span>
          </div>
          <button 
            onClick={() => onViewChange('consult')} 
            className="bg-blue-600 text-white px-4 md:px-8 py-3.5 rounded-2xl text-xs md:text-sm font-black shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 border-b-4 border-blue-800"
          >
            상담예약
          </button>
        </div>
      </header>

      {/* Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
        {children}
      </main>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 h-22 flex md:hidden items-center justify-around z-[90] shadow-[0_-10px_30px_rgba(0,0,0,0.05)] px-2 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className="flex flex-col items-center justify-center w-full h-full gap-1 transition-all"
            >
              <div className={`p-2.5 rounded-2xl transition-all ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400'}`}>
                <Icon size={20} />
              </div>
              <span className={`text-[10px] font-black tracking-tight ${isActive ? 'text-blue-600' : 'text-slate-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
