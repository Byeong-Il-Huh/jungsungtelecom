
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import PhoneCard from './components/PhoneCard';
import { PHONES as INITIAL_PHONES, PLANS as INITIAL_PLANS, INTERNET_SUBSIDIES as INITIAL_INTERNET, DEFAULT_STORE_SETTINGS } from './constants';
import { Phone, ViewType, ChatMessage, Plan, InternetSubsidy, GongsiEntry, CalcType, PhoneSubsidyMap, SubsidyDetail, StoreSettings, PhoneVariant } from './types';
import { getPhoneRecommendation } from './services/geminiService';
import { 
  Send, Smartphone, ChevronRight, MapPin, Calculator, CreditCard, Receipt, Info, 
  UserCheck, Palette, MessageCircle, MessageSquare, Network, MessageSquareShare, Settings, Lock, 
  Tv, Star, CheckCircle2, ShieldCheck, Zap, ArrowRight, Database, Download, Upload, 
  Trash2, Plus, X, Camera, Clock, ThumbsUp, Mail, PhoneCall, ExternalLink, Bell, Globe, Gift,
  PlusCircle, Monitor, CalendarCheck, User, Headset, HardDrive, LayoutDashboard, Tag, HardDriveDownload, Copy
} from 'lucide-react';

const ADMIN_PASSWORD = "akstnwjdtjd12!@";

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('home');
  
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('store_settings');
    return saved ? JSON.parse(saved) : DEFAULT_STORE_SETTINGS;
  });

  const [phones, setPhones] = useState<Phone[]>(() => {
    const saved = localStorage.getItem('phones_data');
    if (!saved) return INITIAL_PHONES;
    return JSON.parse(saved);
  });

  const [plans, setPlans] = useState<Plan[]>(() => {
    const saved = localStorage.getItem('plans_data');
    return saved ? JSON.parse(saved) : INITIAL_PLANS;
  });
  
  const [internetSubsidies, setInternetSubsidies] = useState<InternetSubsidy[]>(() => {
    const saved = localStorage.getItem('internet_subsidies_data');
    return saved ? JSON.parse(saved) : INITIAL_INTERNET;
  });

  const [subsidyMap, setSubsidyMap] = useState<Record<string, PhoneSubsidyMap>>(() => {
    const saved = localStorage.getItem('subsidyMap');
    const baseMap: Record<string, PhoneSubsidyMap> = saved ? JSON.parse(saved) : {};
    phones.forEach(p => {
      if (!baseMap[p.id]) {
        const isApple = p.brand === 'Apple';
        const baseGongsi = isApple ? 150000 : 450000;
        const gongsi: GongsiEntry = { high: baseGongsi, mid: Math.floor(baseGongsi * 0.7), low: Math.floor(baseGongsi * 0.3) };
        const detailMnp: SubsidyDetail = { gongsi: { ...gongsi }, extra: isApple ? 100000 : 250000 };
        const detailKib: SubsidyDetail = { gongsi: { ...gongsi }, extra: isApple ? 80000 : 200000 };
        baseMap[p.id] = { 
          SKT: { mnp: { ...detailMnp }, kib: { ...detailKib } }, 
          KT: { mnp: { ...detailMnp }, kib: { ...detailKib } }, 
          'U+': { mnp: { ...detailMnp }, kib: { ...detailKib } } 
        };
      }
    });
    return baseMap;
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [editingPhone, setEditingPhone] = useState<Phone | null>(null);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [selectedPhone, setSelectedPhone] = useState<Phone | null>(null);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [shopCategory, setShopCategory] = useState<'galaxy' | 'iphone' | 'budget'>('galaxy');
  
  const [calcCarrier, setCalcCarrier] = useState<'SKT' | 'KT' | 'U+'>('SKT');
  const [calcPlan, setCalcPlan] = useState<Plan>(plans.find(p => p.carrier === 'SKT') || plans[0]);
  const [calcMonths, setCalcMonths] = useState<24 | 30 | 36>(24);
  const [calcMethod, setCalcMethod] = useState<'gongsi' | 'seontaek'>('gongsi');
  const [calcType, setCalcType] = useState<CalcType>('mnp'); 
  const [withInternetBundle, setWithInternetBundle] = useState(false); 
  
  const [consultForm, setConsultForm] = useState({ name: '', birth: '', phone: '', currentMobile: 'SKT' });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem('store_settings', JSON.stringify(storeSettings)); }, [storeSettings]);
  useEffect(() => { localStorage.setItem('subsidyMap', JSON.stringify(subsidyMap)); }, [subsidyMap]);
  useEffect(() => { localStorage.setItem('phones_data', JSON.stringify(phones)); }, [phones]);
  useEffect(() => { localStorage.setItem('plans_data', JSON.stringify(plans)); }, [plans]);
  useEffect(() => { localStorage.setItem('internet_subsidies_data', JSON.stringify(internetSubsidies)); }, [internetSubsidies]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const handlePhoneSelect = (phone: Phone) => { 
    setSelectedPhone(phone); 
    setSelectedVariantIndex(0); 
    setSelectedColorIndex(0); 
    const firstPlan = plans.find(p => p.carrier === calcCarrier) || plans[0];
    setCalcPlan(firstPlan);
    setActiveView('calculator'); 
    window.scrollTo(0, 0); 
  };
  
  const calculateQuote = () => {
    if (!selectedPhone) return null;
    const currentVariant = selectedPhone.variants[selectedVariantIndex];
    if (!currentVariant) return null;
    const factoryPrice = currentVariant.price;
    const subsidyData = subsidyMap[selectedPhone.id]?.[calcCarrier]?.[calcType] || null;
    if (!subsidyData) return null;
    let gongsiAmount = 0;
    if (calcMethod === 'gongsi') {
      const { gongsi } = subsidyData;
      if (calcPlan.price >= 100000) gongsiAmount = gongsi.high;
      else if (calcPlan.price >= 60000) gongsiAmount = gongsi.mid;
      else gongsiAmount = gongsi.low;
    }
    const extraSubsidy = subsidyData.extra;
    const carrierInternet = internetSubsidies.find(is => is.provider === (calcCarrier === 'U+' ? 'LGU+' : calcCarrier));
    const bundleDiscount = withInternetBundle ? (carrierInternet?.bundleDiscount || 0) : 0;
    const totalShopDiscount = extraSubsidy + bundleDiscount;
    const principal = Math.max(0, factoryPrice - gongsiAmount - totalShopDiscount);
    const monthlyInterestRate = 0.059 / 12;
    let monthlyInstallment = 0;
    if (principal > 0) monthlyInstallment = (principal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, calcMonths)) / (Math.pow(1 + monthlyInterestRate, calcMonths) - 1);
    const seontaekDiscount = calcMethod === 'seontaek' ? Math.floor(calcPlan.price * 0.25) : 0;
    const totalMonthly = monthlyInstallment + (calcPlan.price - seontaekDiscount);
    return { principal, monthlyInstallment: Math.floor(monthlyInstallment), totalMonthly: Math.floor(totalMonthly), gongsiAmount, extraSubsidy, bundleDiscount, totalShopDiscount };
  };

  const formatConsultMessage = () => {
    const quote = calculateQuote();
    const currentVariant = selectedPhone?.variants[selectedVariantIndex];
    const currentColor = selectedPhone?.colors[selectedColorIndex];
    
    let message = `[정성텔레콤 상담 신청]\n\n`;
    message += `■ 고객 정보\n`;
    message += `- 성함: ${consultForm.name || '미입력'}\n`;
    message += `- 생년월일: ${consultForm.birth || '미입력'}\n`;
    message += `- 연락처: ${consultForm.phone || '미입력'}\n`;
    message += `- 현재 통신사: ${consultForm.currentMobile}\n\n`;
    
    if (selectedPhone) {
      message += `■ 선택 기종 정보\n`;
      message += `- 모델명: ${selectedPhone.name}\n`;
      message += `- 용량: ${currentVariant?.storage || '미선택'}\n`;
      message += `- 색상: ${currentColor?.name || '미선택'}\n\n`;
      
      message += `■ 설계 내용\n`;
      message += `- 가입 통신사: ${calcCarrier}\n`;
      message += `- 가입 구분: ${calcType === 'mnp' ? '번호이동' : '기기변경'}\n`;
      message += `- 요금제: ${calcPlan.name} (${calcPlan.network})\n`;
      message += `- 할인 방식: ${calcMethod === 'gongsi' ? '공시지원금' : '선택약정(25%)'}\n`;
      message += `- 인터넷 결합: ${withInternetBundle ? '포함(추가할인 적용)' : '미포함'}\n\n`;
      
      if (quote) {
        message += `■ 예상 월 납부 요금\n`;
        message += `- 월 총 납부액: ₩${quote.totalMonthly.toLocaleString()}\n`;
      }
    }
    return message;
  };

  const handleAdminAuth = () => { if (adminPasswordInput === ADMIN_PASSWORD) { setIsAdminAuthenticated(true); setAdminPasswordInput(''); } else { alert("비밀번호 오류"); } };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isAiLoading) return;
    setChatMessages(prev => [...prev, { role: 'user', content: inputMessage }]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsAiLoading(true);
    try { 
      const response = await getPhoneRecommendation(currentInput, phones); 
      setChatMessages(prev => [...prev, { role: 'model', content: response }]); 
    } finally { 
      setIsAiLoading(false); 
    }
  };

  const handleDownloadCSV = (type: 'phones' | 'plans') => {
    let csvContent = "\ufeff";
    if (type === 'phones') {
      csvContent += "id,name,brand,category,storage,price,displaySize,displayType,frontCamera,rearCamera,battery,ram\n";
      phones.forEach(p => {
        csvContent += `${p.id},${p.name},${p.brand},${p.category},${p.variants[0]?.storage || ''},${p.variants[0]?.price || 0},${p.specs.displaySize},${p.specs.displayType},${p.specs.frontCamera},${p.specs.rearCamera},${p.specs.battery},${p.specs.ram}\n`;
      });
    } else {
      csvContent += "id,carrier,name,price,category,network,data,calls,sms,eligibility,benefit\n";
      plans.forEach(p => {
        csvContent += `${p.id},${p.carrier},${p.name},${p.price},${p.category},${p.network},${p.data},${p.calls},${p.sms},${p.eligibility},${(p.benefit || '').replace(/,/g, ' ')}\n`;
      });
    }
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${type}_data.csv`);
    link.click();
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'phones' | 'plans') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').slice(1).filter(r => r.trim() !== '');
      if (type === 'phones') {
        const newPhones: Phone[] = rows.map(r => {
          const c = r.split(',');
          return {
            id: c[0] || `p-${Date.now()}-${Math.random()}`, name: c[1] || '', brand: (c[2] as any) || 'Samsung', category: (c[3] as any) || 'galaxy', variants: [{storage: c[4] || '256GB', price: parseInt(c[5]) || 0}], colors: [], image: '',
            tags: { isNew: true, isHot: false, isKids: false, isSenior: false, isFree: false },
            specs: { displaySize: c[6] || '', displayType: c[7] || '', processor: '', frontCamera: c[8] || '', rearCamera: c[9] || '', battery: c[10] || '', ram: c[11] || '' }, description: ''
          };
        });
        setPhones(newPhones);
      } else {
        const newPlans: Plan[] = rows.map(r => {
          const c = r.split(',');
          return { 
            id: c[0] || `pl-${Date.now()}-${Math.random()}`, carrier: (c[1] as any) || 'SKT', name: c[2] || '', price: parseInt(c[3]) || 0, 
            category: (c[4] as any) || 'adult', network: (c[5] as any) || '5G', data: c[6] || '', calls: c[7] || '', sms: c[8] || '', 
            eligibility: c[9] || '', benefit: c[10] || ''
          };
        });
        setPlans(newPlans);
      }
      alert('데이터가 업데이트 되었습니다.');
    };
    reader.readAsText(file);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => callback(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const renderHome = () => (
    <div className="space-y-12 md:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center text-center bg-blue-600 rounded-[30px] md:rounded-[40px] p-6 md:p-24 overflow-hidden text-white shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 to-black/30 pointer-events-none" />
        <div className="z-10 space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 w-full max-w-5xl">
          {/* Top Badge - Fixed Mobile Cut-off */}
          <div className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md px-3 md:px-5 py-2 rounded-full text-[10px] md:text-sm font-black border border-white/20 tracking-tight md:tracking-widest drop-shadow-sm mx-auto max-w-full">
            <ShieldCheck size={14} className="shrink-0" /> <span className="truncate">신뢰와 정직의 상징, 만수동 정성 텔레콤</span>
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-6xl md:text-8xl font-black leading-tight tracking-tighter drop-shadow-lg break-keep px-2">
              우리 가족을 위한<br />
              <span className="text-blue-50 drop-shadow-2xl">가장 투명한 설계</span>
            </h1>
            <p className="text-base md:text-2xl font-bold opacity-90 max-w-3xl mx-auto break-keep px-4">
              모르면 손해 보는 복잡한 통신 혜택들,<br/>
              정성 텔레콤 전문가가 가족 결합 하나까지 정성껏 챙겨드립니다.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-6 pt-4 px-4">
            <button onClick={() => setActiveView('shop')} className="bg-white text-blue-700 px-8 py-4 md:px-10 md:py-5 rounded-2xl md:rounded-3xl font-black text-base md:text-xl shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
              <Zap size={22} className="fill-current"/> 오늘의 시세표 확인
            </button>
            <button onClick={() => setActiveView('consult')} className="bg-blue-800/50 backdrop-blur-md text-white border border-white/20 px-8 py-4 md:px-10 md:py-5 rounded-2xl md:rounded-3xl font-black text-base md:text-xl shadow-xl active:scale-95 transition-all">
              1:1 친절 상담
            </button>
          </div>
        </div>
      </section>

      {/* Internet Section */}
      <section className="bg-slate-900 rounded-[30px] md:rounded-[40px] p-6 md:p-16 text-white shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <h2 className="text-2xl md:text-4xl font-black flex items-center gap-3 drop-shadow-lg break-keep">
              <Tv className="text-blue-400" size={28} /> 
              인터넷 + TV 정성 보너스
            </h2>
            <p className="text-slate-400 font-bold text-sm md:text-lg max-w-2xl break-keep drop-shadow-sm">
              인터넷 가입 시 최대 현금 및 상품권 지급 혜택을 확인하세요.<br className="hidden md:block" /> 휴대폰과 결합하면 혜택이 더욱 커집니다.
            </p>
          </div>
          <button onClick={() => setActiveView('consult')} className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-black shadow-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shrink-0 text-sm md:text-base">
            <Gift size={18}/> 실시간 혜택 문의
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 relative z-10 mt-10">
          {internetSubsidies.map((item, idx) => (
            <div key={idx} className="bg-white/5 p-6 md:p-8 rounded-[24px] md:rounded-[32px] border border-white/10 hover:bg-white/10 transition-all group shadow-inner text-left">
              <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 ${item.provider === 'SKT' ? 'bg-orange-500/20 text-orange-400' : item.provider === 'KT' ? 'bg-red-500/20 text-red-400' : 'bg-pink-500/20 text-pink-400'}`}>{item.provider}</span>
              <p className="font-black text-white text-base md:text-lg mb-2 truncate drop-shadow-lg">{item.product}</p>
              <div className="flex items-baseline gap-1">
                <p className="text-2xl md:text-3xl font-black text-blue-400 drop-shadow-lg">₩{(item.subsidy/10000).toFixed(0)}<span className="text-sm">만</span></p>
                <p className="text-[10px] text-slate-500 font-bold">현금+사은품 최대지원</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Review Section - Restored and Improved */}
      <section className="space-y-8 px-2 md:px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
            <ThumbsUp className="text-blue-600" fill="currentColor" size={24} /> 
            고객님이 직접 남겨주신 정성
          </h2>
          <a href={storeSettings.naverReviewUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-black text-sm flex items-center gap-1 hover:underline">네이버 리뷰 전체보기 <ExternalLink size={14} /></a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {[
            { name: "만수동 거주 이*호님", text: "다른 곳보다 월 요금 설명이 정말 명확해서 좋았습니다. 불필요한 부가서비스 강요가 전혀 없어서 믿음이 가네요.", rating: 5 },
            { name: "인천 거주 김*진님", text: "인터넷이랑 같이 했더니 지원금이 정말 어마어마하네요. 상품권도 제 날짜에 딱딱 챙겨주셔서 너무 감사합니다.", rating: 5 },
            { name: "효도폰 구매 박*숙님", text: "부모님 휴대폰 해드렸는데 사장님이 요금제 관리까지 해주신다고 해서 마음이 놓입니다. 친절함이 급이 다르네요.", rating: 5 }
          ].map((rev, i) => (
            <div key={i} className="bg-white p-8 md:p-10 rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-shadow text-left">
              <div className="flex text-yellow-400 gap-1">
                {[...Array(rev.rating)].map((_, idx) => <Star key={idx} fill="currentColor" size={14}/>)}
              </div>
              <p className="text-slate-700 font-bold leading-relaxed text-sm md:text-base break-keep">"{rev.text}"</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center"><User size={12} className="text-slate-400"/></div>
                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{rev.name}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Phones Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-2 md:px-4">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tighter break-keep">
            <Star className="text-blue-600" fill="currentColor" size={24} /> 
            오늘의 특가 할인 스마트폰
          </h2>
          <button onClick={() => setActiveView('shop')} className="text-blue-600 font-black text-sm flex items-center gap-1 hover:underline">전체 기종 보기 <ChevronRight size={14} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 px-2 md:px-4 text-left">
          {phones.filter(p => p.isRecommended).map(p => <PhoneCard key={p.id} phone={p} onSelect={handlePhoneSelect} tagSettings={storeSettings.tagSettings} />)}
        </div>
      </section>
    </div>
  );

  const renderCalculator = () => {
    if (!selectedPhone) return null;
    const quote = calculateQuote();
    const currentVariant = selectedPhone.variants[selectedVariantIndex];
    const currentColor = selectedPhone.colors[selectedColorIndex];
    return (
      <div className="space-y-8 pb-16 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4 mb-4 px-2">
           <button onClick={() => setActiveView('shop')} className="p-3 bg-white border rounded-full hover:bg-blue-50 shadow-sm transition-all"><ChevronRight className="rotate-180 text-blue-600" /></button>
           <h1 className="text-2xl md:text-4xl font-black tracking-tighter text-slate-900 break-keep">상세 맞춤 견적</h1>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 px-2 text-left">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[40px] p-6 md:p-14 border border-slate-100 shadow-sm space-y-10 md:space-y-12">
              <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center">
                 <div className="w-full md:w-72 aspect-square bg-slate-50 rounded-[40px] flex items-center justify-center p-6 md:p-8 overflow-hidden">
                   <img src={currentColor?.image || selectedPhone.image} className="max-h-full object-contain drop-shadow-lg" alt="" />
                 </div>
                 <div className="flex-1 space-y-6 md:space-y-8 w-full">
                    <div className="text-center md:text-left">
                      <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-2 break-keep">{selectedPhone.name}</h2>
                      <p className="text-slate-400 font-bold">{currentColor?.name} / {currentVariant?.storage}</p>
                    </div>
                    
                    <div className="space-y-3">
                       <h3 className="text-[10px] md:text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2"><HardDriveDownload size={14} /> 용량 선택</h3>
                       <div className="flex flex-wrap gap-2">
                          {selectedPhone.variants.map((v, idx) => (
                             <button key={idx} onClick={() => setSelectedVariantIndex(idx)} className={`px-5 py-3 rounded-2xl font-black text-sm border-2 transition-all ${selectedVariantIndex === idx ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
                                {v.storage}
                             </button>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-3">
                       <h3 className="text-[10px] md:text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-2"><Palette size={14} /> 색상 선택</h3>
                       <div className="flex flex-wrap justify-center md:justify-start gap-4">
                          {selectedPhone.colors.map((c, idx) => (
                            <button key={idx} onClick={() => setSelectedColorIndex(idx)} className={`p-1 rounded-full border-2 transition-all ${selectedColorIndex === idx ? 'border-blue-600 scale-110 shadow-lg' : 'border-transparent opacity-60'}`}>
                              <div className="w-8 h-8 rounded-full border border-slate-200" style={{ backgroundColor: c.hex }} title={c.name}/>
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
              <div className="pt-8 md:pt-12 border-t border-slate-100 space-y-10">
                 <div className="space-y-6">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><Network size={20} className="text-blue-600" /> 통신사/요금제 설정</h3>
                    <div className="grid grid-cols-2 gap-4">
                       <button onClick={() => setCalcType('mnp')} className={`py-4 rounded-3xl font-black text-sm md:text-lg border-2 ${calcType === 'mnp' ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}>번호이동</button>
                       <button onClick={() => setCalcType('kib')} className={`py-4 rounded-3xl font-black text-sm md:text-lg border-2 ${calcType === 'kib' ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}>기기변경</button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 md:gap-4">
                       {(['SKT', 'KT', 'U+'] as const).map(c => (
                         <button key={c} onClick={() => { setCalcCarrier(c); setCalcPlan(plans.find(p => p.carrier === c)!); }} className={`py-4 rounded-3xl font-black text-sm md:text-lg border-2 ${calcCarrier === c ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}>{c}</button>
                       ))}
                    </div>
                    <select title="요금제" className="w-full p-5 md:p-6 bg-slate-50 border rounded-3xl font-black outline-none text-sm md:text-base focus:ring-2 focus:ring-blue-500/20 text-slate-900" value={calcPlan.id} onChange={(e) => setCalcPlan(plans.find(p => p.id === e.target.value)!)}>
                       {plans.filter(p => p.carrier === calcCarrier).map(p => <option key={p.id} value={p.id}>{p.name} ({p.network}) - 월 {p.price.toLocaleString()}원</option>)}
                    </select>

                    <div className="bg-blue-50/50 p-6 rounded-[32px] border border-blue-100 space-y-4 animate-in fade-in">
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="space-y-1"><p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">데이터</p><p className="text-xs font-black text-slate-700">{calcPlan.data}</p></div>
                          <div className="space-y-1"><p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">음성/문자</p><p className="text-xs font-black text-slate-700">{calcPlan.calls} / {calcPlan.sms}</p></div>
                          <div className="space-y-1"><p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">가입대상</p><p className="text-xs font-black text-slate-700">{calcPlan.eligibility}</p></div>
                          <div className="space-y-1"><p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">네트워크</p><p className="text-xs font-black text-slate-700">{calcPlan.network}</p></div>
                       </div>
                       {calcPlan.benefit && (
                         <div className="pt-4 border-t border-blue-100 flex items-start gap-2">
                            <Zap size={14} className="text-blue-600 mt-0.5" />
                            <p className="text-xs font-bold text-blue-800 break-keep">{calcPlan.benefit}</p>
                         </div>
                       )}
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-3">
                       <h3 className="text-[10px] md:text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-2"><CreditCard size={14} /> 할인 방식 선택</h3>
                       <div className="flex gap-2">
                          <button onClick={() => setCalcMethod('gongsi')} className={`flex-1 py-4 rounded-2xl font-black text-xs md:text-sm border-2 ${calcMethod === 'gongsi' ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white text-slate-400'}`}>공시지원금</button>
                          <button onClick={() => setCalcMethod('seontaek')} className={`flex-1 py-4 rounded-2xl font-black text-xs md:text-sm border-2 ${calcMethod === 'seontaek' ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white text-slate-400'}`}>선택약정(25%)</button>
                       </div>
                    </div>
                    <div className="space-y-3">
                       <h3 className="text-[10px] md:text-xs font-black text-rose-500 uppercase tracking-widest flex items-center gap-2"><Tv size={14} /> 인터넷 동시가입 할인</h3>
                       <button onClick={() => setWithInternetBundle(!withInternetBundle)} className={`w-full py-4 rounded-2xl font-black text-xs md:text-sm border-2 flex items-center justify-center gap-2 transition-all ${withInternetBundle ? 'bg-rose-600 border-rose-600 text-white shadow-lg' : 'bg-white text-slate-400'}`}>
                          {withInternetBundle ? <CheckCircle2 size={18} /> : <div className="w-4 h-4 rounded-full border-2 border-slate-200" />}
                          동시가입 할인 (+₩{((internetSubsidies.find(is => is.provider === (calcCarrier === 'U+' ? 'LGU+' : calcCarrier))?.bundleDiscount || 0)/10000).toFixed(0)}만)
                       </button>
                    </div>
                 </div>
              </div>
              <div className="mt-12 p-8 bg-slate-50 rounded-[32px] border border-slate-100 text-center space-y-3">
                <p className="text-sm font-black text-slate-700 break-keep">
                  결합 할인, 제휴 카드 혜택, 매장 추가 지원금 등 고객님의 상황에 맞는 최대 할인을 위해 상담을 신청해 주세요. 
                </p>
                <p className="text-xs font-bold text-blue-600">
                  정성 텔레콤 전문가가 가장 유리한 조건을 정성껏 안내해 드리겠습니다.
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-blue-600 text-white rounded-[40px] p-8 md:p-10 shadow-2xl sticky top-24 border border-white/10 overflow-hidden">
              <h3 className="text-xl md:text-2xl font-black flex items-center gap-3 border-b border-white/10 pb-6 relative z-10 drop-shadow-lg"><Receipt size={24}/> 월 예상 납부 요금</h3>
              <div className="space-y-4 text-[11px] md:text-sm py-8 font-bold relative z-10">
                <div className="flex justify-between"><span>기기 출고가</span><span className="text-white drop-shadow-lg">₩{currentVariant?.price.toLocaleString()}</span></div>
                <div className="flex justify-between text-blue-100"><span>공시지원금</span><span className="drop-shadow-lg">- ₩{quote?.gongsiAmount.toLocaleString()}</span></div>
                <div className="flex justify-between text-blue-100"><span>매장 정성 지원</span><span className="drop-shadow-lg">- ₩{quote?.extraSubsidy.toLocaleString()}</span></div>
                {quote?.bundleDiscount && quote.bundleDiscount > 0 && <div className="flex justify-between text-rose-300"><span>인터넷 동시가입 보너스</span><span className="drop-shadow-lg">- ₩{quote.bundleDiscount.toLocaleString()}</span></div>}
                <div className="h-px bg-white/10 my-4" />
                <p className="text-4xl md:text-6xl font-black text-center text-white drop-shadow-2xl tracking-tighter">₩{quote?.totalMonthly.toLocaleString()}</p>
              </div>
              <button onClick={() => setActiveView('consult')} className="w-full bg-white text-blue-600 py-6 md:py-7 rounded-3xl font-black text-xl md:text-2xl shadow-xl hover:bg-blue-50 transition-all active:scale-95 relative z-10">채팅 상담 신청</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdmin = () => {
    if (!isAdminAuthenticated) {
      return (
        <div className="max-w-md mx-auto my-12 md:my-20 bg-white p-8 md:p-12 rounded-[40px] shadow-2xl space-y-8 text-center animate-in fade-in duration-500">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-xl"><Lock size={32} /></div>
          <h1 className="text-2xl md:text-3xl font-black text-blue-600 tracking-tighter text-slate-900">마스터 로그인</h1>
          <input type="password" title="비밀번호" className="w-full p-5 bg-white border border-slate-200 rounded-3xl text-center text-xl font-black outline-none text-slate-900 placeholder:text-slate-300 focus:ring-4 focus:ring-blue-500/10" placeholder="Password" value={adminPasswordInput} onChange={(e) => setAdminPasswordInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleAdminAuth()} />
          <button onClick={handleAdminAuth} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-base shadow-xl active:scale-95 transition-all">입장하기</button>
        </div>
      );
    }
    return (
      <div className="max-w-7xl mx-auto space-y-8 md:space-y-12 pb-16 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 md:p-12 rounded-[40px] border border-slate-100 shadow-sm text-left">
           <div className="space-y-1 text-center md:text-left">
              <h1 className="text-2xl md:text-4xl font-black flex items-center justify-center md:justify-start gap-4 text-blue-600"><LayoutDashboard size={32}/> 통합 관리 대시보드</h1>
              <p className="text-slate-400 font-bold text-xs md:text-sm">기종, 요금제, 인터넷 지원금을 한곳에서 관리하세요.</p>
           </div>
           <div className="flex flex-wrap gap-2 md:gap-4 w-full md:w-auto justify-center md:justify-end">
              <div className="relative group">
                <button className="bg-emerald-600 text-white px-4 py-4 rounded-2xl font-black text-xs md:text-sm flex items-center gap-2 shadow-lg">
                  <Upload size={16} /> 기종 CSV 업로드
                  <input type="file" accept=".csv" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleCSVUpload(e, 'phones')} />
                </button>
              </div>
              <div className="relative group">
                <button className="bg-indigo-600 text-white px-4 py-4 rounded-2xl font-black text-xs md:text-sm flex items-center gap-2 shadow-lg">
                  <Upload size={16} /> 요금제 CSV 업로드
                  <input type="file" accept=".csv" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleCSVUpload(e, 'plans')} />
                </button>
              </div>
              <button onClick={() => handleDownloadCSV('phones')} className="bg-slate-100 text-slate-600 px-4 py-4 rounded-2xl font-black text-xs md:text-sm flex items-center gap-2 shadow-md"><Download size={16} /> 기종 다운로드</button>
              <button onClick={() => setEditingPhone({ id: `p-${Date.now()}`, name: '', brand: 'Samsung', category: 'galaxy', variants: [{ storage: '256GB', price: 0 }], colors: [{ name: '기본', hex: '#000000', image: '' }], image: '', tags: { isNew: true, isHot: false, isKids: false, isSenior: false, isFree: false }, specs: { displaySize: '', displayType: '', processor: '', frontCamera: '', rearCamera: '', battery: '', ram: '' }, description: '' })} className="bg-blue-600 text-white px-4 py-4 rounded-2xl font-black text-xs md:text-sm flex items-center gap-2 shadow-lg"><Plus size={16} /> 신규 기종 추가</button>
           </div>
        </div>

        {/* Cloud Sync Tool - Solution for persistence */}
        <section className="bg-blue-50 border border-blue-100 rounded-[30px] p-6 md:p-10 space-y-6 text-left">
           <div className="flex items-center gap-3 text-blue-700">
              <Globe size={24} />
              <h3 className="text-lg md:text-xl font-black">데이터 영구 반영 도구</h3>
           </div>
           <p className="text-sm text-blue-600 font-bold break-keep">
             현재 수정한 내용은 본인의 브라우저에만 저장됩니다. 모든 사용자에게 이 내용을 반영하려면 아래 버튼을 눌러 생성된 데이터를 복사하여 소스 코드의 constants.tsx에 업데이트해야 합니다.
           </p>
           <button 
             onClick={() => {
               const data = { phones, plans, internetSubsidies, subsidyMap, storeSettings };
               navigator.clipboard.writeText(JSON.stringify(data, null, 2));
               alert("전체 데이터가 JSON 형식으로 복사되었습니다. 개발자에게 전달해 주세요.");
             }}
             className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-xl active:scale-95"
           >
             <Copy size={16} /> 전체 데이터 복사하기 (JSON)
           </button>
        </section>

        {/* Settings and Tags */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
           <section className="bg-white rounded-[30px] p-6 md:p-10 border shadow-sm space-y-8">
              <h3 className="text-xl md:text-2xl font-black text-blue-600 flex items-center gap-3"><Settings size={24}/> 매장 설정</h3>
              <div className="space-y-4">
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase">상담 전화번호</label>
                   <input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-900" value={storeSettings.smsNumber} onChange={e => setStoreSettings({...storeSettings, smsNumber: e.target.value})} />
                 </div>
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase">카카오톡 URL</label>
                   <input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-900" value={storeSettings.kakaoUrl} onChange={e => setStoreSettings({...storeSettings, kakaoUrl: e.target.value})} />
                 </div>
              </div>
           </section>
           <section className="bg-white rounded-[30px] p-6 md:p-10 border shadow-sm space-y-8">
              <h3 className="text-xl md:text-2xl font-black text-emerald-600 flex items-center gap-3"><Tag size={24}/> 태그 스타일 관리</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 {(['new', 'hot', 'kids', 'senior', 'free'] as const).map(tagKey => (
                    <div key={tagKey} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                       <input type="text" title="태그 라벨" className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-900" value={storeSettings.tagSettings[tagKey].label} onChange={e => { const newTags = {...storeSettings.tagSettings}; newTags[tagKey].label = e.target.value; setStoreSettings({...storeSettings, tagSettings: newTags}); }} />
                       <input type="color" title="태그 색상" className="w-full h-8 rounded-lg cursor-pointer" value={storeSettings.tagSettings[tagKey].color} onChange={e => { const newTags = {...storeSettings.tagSettings}; newTags[tagKey].color = e.target.value; setStoreSettings({...storeSettings, tagSettings: newTags}); }} />
                    </div>
                 ))}
              </div>
           </section>
        </div>

        <section className="bg-white rounded-[30px] p-6 md:p-10 border shadow-sm space-y-8 text-left">
           <h3 className="text-xl md:text-2xl font-black text-rose-600 flex items-center gap-3"><Tv size={24}/> 인터넷/TV 혜택 및 결합 할인</h3>
           <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left min-w-[800px]">
                 <thead><tr className="text-[10px] font-black text-slate-400 uppercase border-b"><th className="pb-4">통신사</th><th className="pb-4">상품명</th><th className="pb-4">지원금</th><th className="pb-4">결합할인</th><th className="pb-4">작업</th></tr></thead>
                 <tbody className="divide-y">
                    {internetSubsidies.map((is, i) => (
                       <tr key={i} className="hover:bg-slate-50/50">
                          <td className="py-4 font-black text-slate-900">{is.provider}</td>
                          <td className="py-4"><input type="text" className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900" value={is.product} onChange={e => { const n = [...internetSubsidies]; n[i].product = e.target.value; setInternetSubsidies(n); }} /></td>
                          <td className="py-4"><input type="number" className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900" value={is.subsidy} onChange={e => { const n = [...internetSubsidies]; n[i].subsidy = parseInt(e.target.value) || 0; setInternetSubsidies(n); }} /></td>
                          <td className="py-4"><input type="number" className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900" value={is.bundleDiscount} onChange={e => { const n = [...internetSubsidies]; n[i].bundleDiscount = parseInt(e.target.value) || 0; setInternetSubsidies(n); }} /></td>
                          <td className="py-4"><button onClick={() => setInternetSubsidies(internetSubsidies.filter((_, idx) => idx !== i))} className="text-rose-500 hover:scale-110 transition-transform"><Trash2 size={18}/></button></td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
           <button onClick={() => setInternetSubsidies([...internetSubsidies, { provider: 'SKT', product: '신규 상품', subsidy: 0, bundleDiscount: 0 }])} className="w-full py-4 border-2 border-dashed border-slate-200 rounded-[20px] text-slate-400 font-black text-sm hover:bg-slate-50 transition-all">+ 인터넷 혜택 항목 추가</button>
        </section>

        <section className="bg-white rounded-[30px] p-6 md:p-10 border shadow-sm space-y-8 text-left">
           <h3 className="text-xl md:text-2xl font-black text-indigo-600 flex items-center gap-3"><Receipt size={24}/> 요금제 데이터 관리</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map(p => (
                 <div key={p.id} className="p-5 border border-slate-100 rounded-[24px] bg-slate-50 flex items-center gap-4 hover:bg-white hover:shadow-lg transition-all">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-black text-xs text-slate-400">{p.carrier}</div>
                    <div className="flex-1 min-w-0"><p className="font-black text-sm truncate text-slate-900">{p.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase">{p.price.toLocaleString()}원 | {p.data}</p></div>
                    <div className="flex gap-1"><button onClick={() => setEditingPlan(p)} className="p-2 text-slate-400 hover:text-indigo-600"><Settings size={16}/></button><button onClick={() => setPlans(plans.filter(pl => pl.id !== p.id))} className="p-2 text-rose-400 hover:text-rose-600"><Trash2 size={16}/></button></div>
                 </div>
              ))}
           </div>
           <button onClick={() => setEditingPlan({ id: `pl-${Date.now()}`, carrier: 'SKT', name: '', price: 0, category: 'adult', network: '5G', data: '', calls: '', sms: '', eligibility: '', benefit: '' })} className="w-full py-4 border-2 border-dashed border-slate-200 rounded-[20px] text-slate-400 font-black text-sm hover:bg-slate-50 transition-all">+ 신규 요금제 직접 추가</button>
        </section>

        <section className="bg-white rounded-[30px] p-6 md:p-10 border shadow-sm space-y-8 text-left">
           <h3 className="text-xl md:text-2xl font-black text-blue-600 flex items-center gap-3"><Smartphone size={24}/> 단말기 마스터 관리</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {phones.map(p => (
                 <div key={p.id} className="p-5 border border-slate-100 rounded-[24px] bg-slate-50 flex items-center gap-4 hover:bg-white hover:shadow-lg transition-all">
                    <img src={p.colors[0]?.image || p.image} className="w-12 h-12 object-contain" alt="" />
                    <div className="flex-1 min-w-0"><p className="font-black text-sm text-slate-900">{p.name} {p.isRecommended && <span className="text-blue-600 ml-1">[추천]</span>}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.brand} | {p.category}</p></div>
                    <div className="flex gap-1"><button onClick={() => setEditingPhone(p)} className="p-2 text-slate-400 hover:text-blue-600"><Settings size={16}/></button><button onClick={() => setPhones(phones.filter(ph => ph.id !== p.id))} className="p-2 text-rose-400 hover:text-rose-600"><Trash2 size={16}/></button></div>
                 </div>
              ))}
           </div>
        </section>

        {/* Modal: Phone Editor */}
        {editingPhone && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-2 md:p-4">
            <div className="bg-white w-full max-w-5xl h-[95vh] rounded-[30px] md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col text-left">
               <div className="p-6 md:p-8 border-b bg-slate-50 flex justify-between items-center">
                  <h3 className="text-xl md:text-2xl font-black text-slate-900">단말기 마스터 에디터</h3>
                  <button onClick={() => setEditingPhone(null)} className="p-2 bg-white rounded-full hover:rotate-90 transition-all"><X size={20}/></button>
               </div>
               <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-6">
                        <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-2"><Info size={14}/> 기본 정보 및 분류 설정</h4>
                        <div className="space-y-4 bg-blue-50/50 p-6 rounded-[24px] md:rounded-[32px] border border-blue-100">
                           <label className="flex items-center gap-3 cursor-pointer">
                              <input type="checkbox" className="w-5 h-5 rounded border-blue-200 text-blue-600" checked={editingPhone.isRecommended} onChange={e => setEditingPhone({...editingPhone, isRecommended: e.target.checked})} />
                              <span className="font-black text-blue-900">오늘의 특가 할인 스마트폰(홈화면) 노출</span>
                           </label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">기종명</label><input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-sm text-slate-900" value={editingPhone.name} onChange={e => setEditingPhone({...editingPhone, name: e.target.value})} /></div>
                           <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">브랜드</label><select className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-sm text-slate-900" value={editingPhone.brand} onChange={e => setEditingPhone({...editingPhone, brand: e.target.value as any})}><option value="Samsung">Samsung</option><option value="Apple">Apple</option></select></div>
                        </div>
                        <div className="space-y-1">
                           <label className="text-[10px] font-black text-slate-400 uppercase">분류 (홈/시세표 탭 구분)</label>
                           <select className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-sm text-blue-600" value={editingPhone.category} onChange={e => setEditingPhone({...editingPhone, category: e.target.value as any})}>
                              <option value="galaxy">갤럭시 (Galaxy)</option>
                              <option value="iphone">아이폰 (iPhone)</option>
                              <option value="budget">보급형/효도폰 (Budget)</option>
                           </select>
                        </div>
                        
                        <div className="space-y-4">
                           <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2"><HardDriveDownload size={14}/> 멀티 용량 및 출고가</h4>
                           <div className="space-y-2">
                              {editingPhone.variants.map((v, idx) => (
                                 <div key={idx} className="flex gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                                    <input type="text" placeholder="용량 (예: 256GB)" className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900" value={v.storage} onChange={e => { const n = [...editingPhone.variants]; n[idx].storage = e.target.value; setEditingPhone({...editingPhone, variants: n}); }} />
                                    <input type="number" placeholder="출고가" className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900" value={v.price} onChange={e => { const n = [...editingPhone.variants]; n[idx].price = parseInt(e.target.value) || 0; setEditingPhone({...editingPhone, variants: n}); }} />
                                    <button onClick={() => setEditingPhone({...editingPhone, variants: editingPhone.variants.filter((_, i) => i !== idx)})} className="p-2 text-rose-500 hover:text-rose-700 transition-colors"><Trash2 size={16}/></button>
                                 </div>
                              ))}
                              <button onClick={() => setEditingPhone({...editingPhone, variants: [...editingPhone.variants, {storage: '', price: 0}]})} className="w-full py-2 border-2 border-dashed border-indigo-100 rounded-xl text-indigo-400 font-black text-xs hover:bg-indigo-50 transition-all">+ 용량 추가</button>
                           </div>
                        </div>

                        <div className="space-y-4">
                           <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">태그 노출 선택</h4>
                           <div className="flex flex-wrap gap-2">
                              {(['isNew', 'isHot', 'isKids', 'isSenior', 'isFree'] as const).map(tagKey => (
                                 <button key={tagKey} onClick={() => setEditingPhone({...editingPhone, tags: {...editingPhone.tags, [tagKey]: !editingPhone.tags[tagKey]}})} className={`px-4 py-2 rounded-full text-xs font-black border-2 transition-all ${editingPhone.tags[tagKey] ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
                                    {storeSettings.tagSettings[tagKey.replace('is', '').toLowerCase() as keyof StoreSettings['tagSettings']]?.label || tagKey}
                                 </button>
                              ))}
                           </div>
                        </div>
                     </div>
                     <div className="space-y-4">
                        <h4 className="text-xs font-black text-rose-600 uppercase tracking-widest flex items-center gap-2"><Palette size={14}/> 색상 및 이미지</h4>
                        <div className="space-y-3">
                           {editingPhone.colors.map((c, idx) => (
                             <div key={idx} className="flex flex-wrap items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm relative group">
                                <input type="text" placeholder="색상명" className="flex-1 min-w-[120px] p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900" value={c.name} onChange={e => { const n = [...editingPhone.colors]; n[idx].name = e.target.value; setEditingPhone({...editingPhone, colors: n}); }} />
                                <div className="flex items-center gap-2">
                                   <input type="color" className="w-8 h-8 rounded-lg cursor-pointer" value={c.hex} onChange={e => { const n = [...editingPhone.colors]; n[idx].hex = e.target.value; setEditingPhone({...editingPhone, colors: n}); }} />
                                   <label className="p-2 bg-white border border-slate-200 rounded-xl cursor-pointer shadow-sm hover:bg-slate-50 transition-all"><Camera size={16} className="text-slate-400"/><input type="file" className="hidden" accept="image/*" onChange={e => handleImageUpload(e, (url) => { const n = [...editingPhone.colors]; n[idx].image = url; setEditingPhone({...editingPhone, colors: n}); })} /></label>
                                   {c.image && <img src={c.image} className="w-10 h-10 object-contain rounded-lg border bg-white" alt="" />}
                                </div>
                                <button onClick={() => setEditingPhone({...editingPhone, colors: editingPhone.colors.filter((_, i) => i !== idx)})} className="p-1 bg-white border rounded-full shadow-md text-rose-500 hover:text-rose-700"><X size={14}/></button>
                             </div>
                           ))}
                           <button onClick={() => setEditingPhone({...editingPhone, colors: [...editingPhone.colors, {name: '새 색상', hex: '#000000', image: ''}]})} className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-black text-xs hover:bg-slate-50 transition-all">+ 색상 추가</button>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2"><Database size={14}/> 지원금 상세 설정 (MNP/KIB 분리)</h4>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(['SKT', 'KT', 'U+'] as const).map(carrier => (
                          <div key={carrier} className="p-6 bg-slate-50 rounded-[24px] md:rounded-[32px] border border-slate-200 space-y-4">
                             <p className="font-black text-indigo-900 text-center uppercase border-b border-slate-200 pb-2">{carrier} 지원금</p>
                             {['high', 'mid', 'low'].map(tier => (
                               <div key={tier} className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase">{tier === 'high' ? '고가(10만↑)' : tier === 'mid' ? '중가(6만↑)' : '저가'} 공시지원</label>
                                  <input type="number" className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900" value={subsidyMap[editingPhone.id]?.[carrier]?.mnp.gongsi[tier as keyof GongsiEntry] || 0} onChange={e => {
                                      const newMap = {...subsidyMap};
                                      if(!newMap[editingPhone.id]) return;
                                      newMap[editingPhone.id][carrier].mnp.gongsi[tier as keyof GongsiEntry] = parseInt(e.target.value) || 0;
                                      newMap[editingPhone.id][carrier].kib.gongsi[tier as keyof GongsiEntry] = parseInt(e.target.value) || 0;
                                      setSubsidyMap(newMap);
                                    }} 
                                  />
                               </div>
                             ))}
                             <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                                <div className="space-y-1"><label className="text-[8px] font-black text-blue-600 uppercase">번호이동 지원</label><input type="number" className="w-full p-2 bg-white border-blue-100 rounded-xl text-xs font-black text-blue-900" value={subsidyMap[editingPhone.id]?.[carrier]?.mnp.extra || 0} onChange={e => { const nm = {...subsidyMap}; nm[editingPhone.id][carrier].mnp.extra = parseInt(e.target.value) || 0; setSubsidyMap(nm); }} /></div>
                                <div className="space-y-1"><label className="text-[8px] font-black text-rose-600 uppercase">기기변경 지원</label><input type="number" className="w-full p-2 bg-white border-rose-100 rounded-xl text-xs font-black text-rose-900" value={subsidyMap[editingPhone.id]?.[carrier]?.kib.extra || 0} onChange={e => { const nm = {...subsidyMap}; nm[editingPhone.id][carrier].kib.extra = parseInt(e.target.value) || 0; setSubsidyMap(nm); }} /></div>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
               <div className="p-8 border-t bg-slate-50 flex gap-4">
                  <button onClick={() => setEditingPhone(null)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all">취소</button>
                  <button onClick={() => {
                     const updatedPhone = { ...editingPhone };
                     if (updatedPhone.colors.length > 0 && updatedPhone.colors[0].image) updatedPhone.image = updatedPhone.colors[0].image;
                     setPhones(phones.map(p => p.id === updatedPhone.id ? updatedPhone : p).concat(phones.find(p => p.id === updatedPhone.id) ? [] : [updatedPhone]));
                     setEditingPhone(null);
                  }} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all">저장 완료</button>
               </div>
            </div>
          </div>
        )}

        {/* Modal: Plan Editor */}
        {editingPlan && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-2 md:p-4">
            <div className="bg-white w-full max-w-2xl rounded-[30px] md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col text-left">
               <div className="p-6 md:p-8 border-b bg-indigo-50 flex justify-between items-center">
                  <h3 className="text-xl md:text-2xl font-black text-indigo-900">요금제 마스터 에디터</h3>
                  <button onClick={() => setEditingPlan(null)} className="p-2 bg-white rounded-full hover:rotate-90 transition-all"><X size={20}/></button>
               </div>
               <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">통신사</label><select className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" value={editingPlan.carrier} onChange={e => setEditingPlan({...editingPlan, carrier: e.target.value as any})}><option value="SKT">SKT</option><option value="KT">KT</option><option value="U+">U+</option></select></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">요금제명</label><input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" value={editingPlan.name} onChange={e => setEditingPlan({...editingPlan, name: e.target.value})} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">월 요금 (원)</label><input type="number" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" value={editingPlan.price} onChange={e => setEditingPlan({...editingPlan, price: parseInt(e.target.value) || 0})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">데이터 제공</label><input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" value={editingPlan.data} onChange={e => setEditingPlan({...editingPlan, data: e.target.value})} /></div>
                  </div>
                  <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">가입 대상/혜택 설명</label><input type="text" className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" value={editingPlan.benefit || ''} onChange={e => setEditingPlan({...editingPlan, benefit: e.target.value})} placeholder="예: 커피 50% 할인, VIP 멤버십 제공" /></div>
               </div>
               <div className="p-8 border-t bg-slate-50 flex gap-4">
                  <button onClick={() => setEditingPlan(null)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all">취소</button>
                  <button onClick={() => { setPlans(plans.map(p => p.id === editingPlan.id ? editingPlan : p).concat(plans.find(p => p.id === editingPlan.id) ? [] : [editingPlan])); setEditingPlan(null); }} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition-all">저장 완료</button>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAiChat = () => (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-250px)] md:h-[calc(100vh-300px)] animate-in fade-in duration-500">
      <div className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-xl flex-1 flex flex-col overflow-hidden mx-2">
        <div className="p-6 md:p-8 bg-blue-600 text-white flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center"><MessageSquare size={24} /></div>
            <div className="text-left"><h2 className="text-xl md:text-2xl font-black">AI 수석 컨설턴트</h2><p className="text-[10px] font-bold text-blue-100 uppercase tracking-widest">Real-time Support</p></div>
          </div>
          <button onClick={() => setChatMessages([])} className="p-2 hover:bg-white/10 rounded-xl transition-all"><Trash2 size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 bg-slate-50/50 no-scrollbar">
          {chatMessages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-12">
              <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center animate-bounce shadow-inner"><Smartphone size={40} /></div>
              <p className="text-xl font-black text-slate-900 tracking-tighter">무엇을 도와드릴까요?</p>
              <p className="text-sm text-slate-400 font-bold max-w-xs mx-auto">기종 추천부터 유지 기간까지,<br/>궁금한 점을 자유롭게 물어보세요!</p>
            </div>
          )}
          {chatMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] p-4 md:p-6 rounded-[28px] text-sm md:text-base font-bold shadow-sm text-left ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-lg' : 'bg-white text-slate-800 rounded-bl-lg border border-slate-100'}`}>
                {msg.content.split('\n').map((line, j) => (<React.Fragment key={j}>{line}<br /></React.Fragment>))}
              </div>
            </div>
          ))}
          {isAiLoading && <div className="flex justify-start"><div className="bg-white p-6 rounded-[28px] rounded-bl-lg border border-slate-100 shadow-sm flex items-center gap-2"><div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" /><div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75" /><div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150" /></div></div>}
          <div ref={chatEndRef} />
        </div>
        <div className="p-6 md:p-8 bg-white border-t border-slate-100">
          <div className="flex gap-4 items-center">
            <input type="text" className="flex-1 p-5 md:p-6 bg-slate-50 border border-slate-200 rounded-[30px] font-black outline-none focus:ring-4 focus:ring-blue-500/10 text-slate-900 placeholder:text-slate-400" placeholder="메시지를 입력하세요..." value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} />
            <button onClick={handleSendMessage} disabled={isAiLoading || !inputMessage.trim()} className="w-14 h-14 md:w-16 md:h-16 bg-blue-600 text-white rounded-[24px] flex items-center justify-center shadow-xl hover:bg-blue-700 disabled:opacity-50 shrink-0 transition-all active:scale-95"><Send size={24} /></button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout activeView={activeView} onViewChange={setActiveView}>
      {activeView === 'home' && renderHome()}
      {activeView === 'shop' && (
        <div className="space-y-8 md:space-y-12 pb-16">
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter px-2 break-keep">오늘의 실시간 시세표</h1>
          <div className="flex justify-center mb-6 md:mb-8 px-2 overflow-x-auto no-scrollbar">
             <div className="inline-flex bg-slate-200 p-1.5 rounded-2xl md:rounded-3xl gap-1 whitespace-nowrap">
               {(['galaxy', 'iphone', 'budget'] as const).map(c => (
                 <button key={c} onClick={() => setShopCategory(c)} className={`px-6 md:px-10 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-xs md:text-sm font-black transition-all ${shopCategory === c ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}>{c === 'galaxy' ? '갤럭시' : c === 'iphone' ? '아이폰' : '보급형/효도폰'}</button>
               ))}
             </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 px-2 text-left">
            {phones.filter(p => p.category === shopCategory).map(p => <PhoneCard key={p.id} phone={p} onSelect={handlePhoneSelect} tagSettings={storeSettings.tagSettings} />)}
          </div>
        </div>
      )}
      {activeView === 'calculator' && renderCalculator()}
      {activeView === 'consult' && (
        <div className="max-w-4xl mx-auto space-y-8 md:space-y-12 pb-16 px-2">
          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-slate-900 break-keep">채팅으로 정성껏 상담해 드립니다</h1>
            <p className="text-slate-500 font-bold text-sm md:text-lg break-keep">전문가가 고객님의 상황에 맞는 최고의 혜택을 찾아드립니다.</p>
          </div>
          <div className="bg-white rounded-[40px] md:rounded-[60px] p-8 md:p-16 border border-slate-100 shadow-2xl space-y-10 md:space-y-12 relative overflow-hidden text-left">
             <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl" />
             <div className="space-y-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                   <div className="space-y-2"><label className="text-[10px] md:text-xs font-black text-slate-400 ml-2 uppercase tracking-widest">성함</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 placeholder:text-slate-400" value={consultForm.name} onChange={e => setConsultForm({...consultForm, name: e.target.value})} placeholder="성함" /></div>
                   <div className="space-y-2"><label className="text-[10px] md:text-xs font-black text-slate-400 ml-2 uppercase tracking-widest">생년월일</label><input type="text" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 placeholder:text-slate-400" value={consultForm.birth} onChange={e => setConsultForm({...consultForm, birth: e.target.value})} placeholder="900101 (6자리)" /></div>
                   <div className="space-y-2"><label className="text-[10px] md:text-xs font-black text-slate-400 ml-2 uppercase tracking-widest">전화번호</label><input type="tel" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 placeholder:text-slate-400" value={consultForm.phone} onChange={e => setConsultForm({...consultForm, phone: e.target.value})} placeholder="010-1234-5678" /></div>
                   <div className="space-y-2"><label className="text-[10px] md:text-xs font-black text-slate-400 ml-2 uppercase tracking-widest">현재 통신사</label><select className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900" value={consultForm.currentMobile} onChange={e => setConsultForm({...consultForm, currentMobile: e.target.value})}><option value="SKT">SKT</option><option value="KT">KT</option><option value="U+">U+</option><option value="알뜰폰">알뜰폰</option></select></div>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                <button onClick={() => window.location.href = `sms:${storeSettings.smsNumber}?body=${encodeURIComponent(formatConsultMessage())}`} className="w-full bg-blue-600 text-white py-6 md:py-8 rounded-[30px] font-black text-lg shadow-2xl hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3"><MessageCircle size={28} /> 문자 상담 예약</button>
                <button onClick={() => window.open(storeSettings.kakaoUrl, '_blank')} className="w-full bg-yellow-400 text-black py-6 md:py-8 rounded-[30px] font-black text-lg shadow-2xl hover:bg-yellow-500 active:scale-95 transition-all flex items-center justify-center gap-3"><MessageSquareShare size={28} /> 카카오톡 상담</button>
             </div>
          </div>
        </div>
      )}
      {activeView === 'ai' && renderAiChat()}
      {activeView === 'support' && (
        <div className="space-y-12 pb-16 text-center animate-in fade-in duration-700">
          <div className="space-y-4 px-2">
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter break-keep">매장 방문 안내</h1>
            <p className="text-slate-500 font-bold text-sm md:text-lg break-keep">만수동 정성 텔레콤에서 기다리고 있겠습니다.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 text-left px-2">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-sm relative h-[400px] md:h-[500px]">
                 <div className="absolute inset-0 bg-blue-50 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-2xl animate-bounce mb-4"><MapPin size={32} /></div>
                    <p className="text-lg md:text-xl font-black text-slate-900">정성 텔레콤 (인천 만수동)</p>
                    <p className="text-xs text-slate-400">인천광역시 남동구 만수서로 76 1층</p>
                 </div>
                 <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 flex gap-3 md:gap-4 w-full px-6 max-w-md">
                    <a href={storeSettings.naverMapUrl} target="_blank" rel="noopener noreferrer" className="flex-1 bg-white text-blue-600 py-4 md:py-6 rounded-2xl md:rounded-3xl font-black text-sm md:text-lg flex items-center justify-center shadow-2xl border border-blue-50 hover:bg-blue-50 transition-colors">네이버 지도</a>
                    <a href={storeSettings.kakaoMapUrl} target="_blank" rel="noopener noreferrer" className="flex-1 bg-yellow-400 text-black py-4 md:py-6 rounded-2xl md:rounded-3xl font-black text-sm md:text-lg flex items-center justify-center shadow-2xl hover:bg-yellow-500 transition-colors">카카오맵</a>
                 </div>
              </div>
            </div>
            <div className="bg-blue-600 text-white rounded-[40px] p-8 md:p-10 shadow-2xl space-y-8 h-fit relative overflow-hidden text-left">
               <h2 className="text-2xl md:text-3xl font-black relative z-10 border-b border-white/10 pb-6 break-keep">정성 텔레콤 정보</h2>
               <div className="space-y-6 font-bold relative z-10 text-sm md:text-base">
                  <div className="flex items-start gap-4"><MapPin className="shrink-0 mt-1"/> <span>인천 남동구 만수서로 76 1층</span></div>
                  <div className="flex items-center gap-4"><Smartphone className="shrink-0"/> <span>{storeSettings.smsNumber}</span></div>
                  <div className="flex items-center gap-4"><Clock className="shrink-0"/> <span>10:00 - 22:00 (연중무휴)</span></div>
               </div>
            </div>
          </div>
          <div className="pt-20 flex justify-center pb-8"><button onClick={() => setActiveView('admin')} className="flex items-center gap-2 text-slate-300 hover:text-blue-400 py-3 px-6 border border-transparent hover:border-blue-100 rounded-full transition-all text-[10px] md:text-xs font-black uppercase tracking-widest"><Lock size={14} /> Admin Access</button></div>
        </div>
      )}
      {activeView === 'admin' && renderAdmin()}
      
      {/* Floating Buttons */}
      <div className="fixed bottom-28 right-4 md:bottom-12 md:right-12 z-[100] flex flex-col gap-3">
         <button title="챗봇 상담" onClick={() => setActiveView('ai')} className="relative w-16 h-16 bg-white border border-slate-200 rounded-full shadow-2xl flex flex-col items-center justify-center text-indigo-600 hover:scale-110 active:scale-90 transition-all border-none shadow-[0_10px_30px_rgba(0,0,0,0.1)] hover:shadow-indigo-500/20">
           <Headset size={24} />
           <span className="text-[8px] font-black mt-1 leading-none">챗봇</span>
         </button>
         <button title="상담 예약" onClick={() => setActiveView('consult')} className="w-16 h-16 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center text-white border-4 border-white hover:scale-110 active:scale-90 transition-all shadow-blue-600/30">
           <MessageSquare size={32} />
         </button>
      </div>
    </Layout>
  );
};

export default App;
