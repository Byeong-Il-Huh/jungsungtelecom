
export interface PhoneVariant {
  storage: string;
  price: number;
}

export interface PhoneColor {
  name: string;
  hex: string;
  image: string;
}

export interface Phone {
  id: string;
  name: string;
  brand: 'Apple' | 'Samsung';
  category: 'galaxy' | 'iphone' | 'budget';
  variants: PhoneVariant[];
  colors: PhoneColor[];
  image: string;
  isRecommended?: boolean;
  tags: {
    isNew: boolean;
    isHot: boolean;
    isKids: boolean;
    isSenior: boolean;
    isFree: boolean;
  };
  specs: {
    displaySize: string;
    displayType: string;
    processor: string;
    frontCamera: string;
    rearCamera: string;
    battery: string;
    ram: string;
  };
  description: string;
}

export interface TagStyle {
  label: string;
  color: string;
}

export interface StoreSettings {
  smsNumber: string;
  kakaoUrl: string;
  naverMapUrl: string;
  naverReviewUrl: string;
  kakaoMapUrl: string;
  tagSettings: {
    new: TagStyle;
    hot: TagStyle;
    kids: TagStyle;
    senior: TagStyle;
    free: TagStyle;
  };
}

export type PlanCategory = 'adult' | 'youth' | 'senior' | 'teen' | 'child';

export interface Plan {
  id: string;
  carrier: 'SKT' | 'KT' | 'U+';
  name: string;
  price: number;
  category: PlanCategory;
  network: '5G' | 'LTE';
  data: string;
  calls: string;
  sms: string;
  eligibility: string;
  benefit?: string; // 요금제별 제공 혜택 (한 줄)
}

export interface InternetSubsidy {
  provider: 'SKT' | 'KT' | 'LGU+';
  product: string;
  subsidy: number; // 고객에게 지급되는 상품권/현금 금액
  bundleDiscount: number; // 휴대폰 결합 시 적용되는 추가 할인액
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface GongsiEntry {
  high: number;
  mid: number;
  low: number;
}

export interface SubsidyDetail {
  gongsi: GongsiEntry;
  extra: number;
}

export interface CarrierSubsidy {
  mnp: SubsidyDetail;
  kib: SubsidyDetail;
}

export interface PhoneSubsidyMap {
  SKT: CarrierSubsidy;
  KT: CarrierSubsidy;
  'U+': CarrierSubsidy;
}

export type ViewType = 'home' | 'shop' | 'compare' | 'ai' | 'support' | 'detail' | 'calculator' | 'consult' | 'admin';
export type CalcType = 'mnp' | 'kib';
