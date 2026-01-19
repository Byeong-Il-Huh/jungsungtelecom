
import React from 'react';
import { Phone, StoreSettings } from '../types';
import { ArrowRight, Cpu, Monitor, Camera } from 'lucide-react';

interface PhoneCardProps {
  phone: Phone;
  onSelect: (phone: Phone) => void;
  tagSettings?: StoreSettings['tagSettings'];
}

const PhoneCard: React.FC<PhoneCardProps> = ({ phone, onSelect, tagSettings }) => {
  const minPrice = phone.variants[0]?.price || 0;
  const cardImage = phone.colors[0]?.image || phone.image;

  const phoneTags = tagSettings ? [
    { show: phone.tags?.isNew, ...tagSettings.new },
    { show: phone.tags?.isHot, ...tagSettings.hot },
    { show: phone.tags?.isKids, ...tagSettings.kids },
    { show: phone.tags?.isSenior, ...tagSettings.senior },
    { show: phone.tags?.isFree, ...tagSettings.free },
  ] : [];

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-50">
        <img 
          src={cardImage} 
          alt={phone.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {phoneTags.filter(t => t.show).map((tag, idx) => (
            <span key={idx} className={`text-white text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider shadow-sm w-fit drop-shadow-sm`} style={{ backgroundColor: tag.color }}>
              {tag.label}
            </span>
          ))}
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-0.5">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{phone.brand}</p>
        </div>
        <h3 className="text-base md:text-lg font-black text-slate-900 mb-2 truncate leading-tight break-keep">{phone.name}</h3>
        <p className="text-lg md:text-xl font-black text-blue-600 mb-4 leading-none">
          <span className="text-[10px] text-slate-400 font-bold align-middle mr-1 tracking-tight">출고가</span>
          ₩{minPrice.toLocaleString()}~
        </p>
        
        <div className="grid grid-cols-1 gap-1.5 mb-5">
          <div className="flex items-center gap-2 text-[10px] text-slate-500 bg-slate-50 p-2 rounded-xl font-bold">
            <Monitor size={12} className="text-blue-500 shrink-0" />
            <span className="truncate">{phone.specs.displaySize} {phone.specs.displayType}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 bg-slate-50 p-2 rounded-xl font-bold">
            <Camera size={12} className="text-blue-500 shrink-0" />
            <span className="truncate">후면 {phone.specs.rearCamera}</span>
          </div>
        </div>

        <button 
          onClick={() => onSelect(phone)}
          className="w-full bg-slate-900 text-white text-xs md:text-sm font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
        >
          상세 견적 확인
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default PhoneCard;
