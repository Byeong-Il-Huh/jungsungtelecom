
import { Phone, Plan, InternetSubsidy } from './types';

export const LAST_UPDATE = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

export const DEFAULT_STORE_SETTINGS = {
  smsNumber: "01081199471",
  kakaoUrl: "https://open.kakao.com/o/shlijvbi",
  naverMapUrl: "https://m.place.naver.com/place/2081564811/home",
  naverReviewUrl: "https://m.place.naver.com/place/2081564811/review/visitor",
  kakaoMapUrl: "https://map.kakao.com/link/search/인천광역시 남동구 만수서로 76",
  tagSettings: {
    new: { label: 'NEW', color: '#2563eb' },
    hot: { label: 'HOT', color: '#e11d48' },
    kids: { label: '키즈폰', color: '#16a34a' },
    senior: { label: '효도폰', color: '#9333ea' },
    free: { label: '공짜폰', color: '#0891b2' }
  }
};

export const INTERNET_SUBSIDIES: InternetSubsidy[] = [
  { provider: 'SKT', product: '인터넷+TV (1G)', subsidy: 470000, bundleDiscount: 400000 },
  { provider: 'KT', product: '인터넷+TV (1G)', subsidy: 450000, bundleDiscount: 350000 },
  { provider: 'LGU+', product: '인터넷+TV (1G)', subsidy: 470000, bundleDiscount: 450000 },
];

export const PHONES: Phone[] = [
  {
    id: 's25-ultra',
    name: 'Galaxy S25 Ultra',
    brand: 'Samsung',
    category: 'galaxy',
    isRecommended: true,
    variants: [{ storage: '256GB', price: 1758000 }, { storage: '512GB', price: 1914000 }],
    colors: [{ name: '티타늄 블랙', hex: '#1c1c1c', image: 'https://images.unsplash.com/photo-1707018318281-9b6528701986?q=80&w=800&auto=format&fit=crop' }],
    image: 'https://images.unsplash.com/photo-1707018318281-9b6528701986?q=80&w=800&auto=format&fit=crop',
    tags: { isNew: true, isHot: true, isKids: false, isSenior: false, isFree: false },
    specs: { displaySize: '6.9인치', displayType: 'Dynamic AMOLED 2X', processor: 'Snapdragon 8 Elite', frontCamera: '12MP', rearCamera: '200MP+50MP+12MP+10MP', battery: '5000mAh', ram: '12GB' },
    description: 'S펜 지원 최강 성능.'
  },
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    brand: 'Apple',
    category: 'iphone',
    isRecommended: true,
    variants: [{ storage: '128GB', price: 1550000 }, { storage: '256GB', price: 1700000 }],
    colors: [{ name: '내추럴 티타늄', hex: '#bebbb4', image: 'https://images.unsplash.com/photo-1726848245781-a67b37e316d2?q=80&w=800&auto=format&fit=crop' }],
    image: 'https://images.unsplash.com/photo-1726848245781-a67b37e316d2?q=80&w=800&auto=format&fit=crop',
    tags: { isNew: true, isHot: true, isKids: false, isSenior: false, isFree: false },
    specs: { displaySize: '6.3인치', displayType: 'Super Retina XDR', processor: 'A18 Pro', frontCamera: '12MP', rearCamera: '48MP+48MP+12MP', battery: '3274mAh', ram: '8GB' },
    description: '애플 인텔리전스 완벽 지원.'
  }
];

export const PLANS: Plan[] = [
  { id: 'skt-5g-125', carrier: 'SKT', name: '5GX 플래티넘', price: 125000, category: 'adult', network: '5G', data: '완전 무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: 'VIP 멤버십, 우주패스all 무료, 스마트기기 2회선 무료' },
  { id: 'skt-5g-89', carrier: 'SKT', name: '5GX 프라임', price: 89000, category: 'adult', network: '5G', data: '완전 무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: 'VIP 멤버십, 우주패스/Wavve/FLO 중 택1 할인' },
  { id: 'skt-5g-youth-59', carrier: 'SKT', name: '0청년 59', price: 59000, category: 'youth', network: '5G', data: '36GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 34세 이하', benefit: '커피/영화 50% 할인, 로밍 50% 할인' },
  { id: 'skt-5g-senior-45', carrier: 'SKT', name: '5G 시니어 A형', price: 45000, category: 'senior', network: '5G', data: '10GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 65세 이상', benefit: '기초연금 수급자 추가 감면 가능' },
  { id: 'skt-5g-child-26', carrier: 'SKT', name: '5G ZEM 플랜 스페셜', price: 26000, category: 'child', network: '5G', data: '2GB+무제한', calls: '무제한(지정2회선 포함)', sms: '무제한', eligibility: '만 12세 이하', benefit: 'EBS 데이터 무제한' },
  { id: 'skt-lte-100', carrier: 'SKT', name: 'T플랜 맥스', price: 100000, category: 'adult', network: 'LTE', data: '완전 무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: 'VIP 멤버십, 분실파손보험 지원' },
  { id: 'skt-lte-youth-50', carrier: 'SKT', name: '0플랜 라지', price: 50000, category: 'teen', network: 'LTE', data: '100GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 24세 이하', benefit: '주말 데이터 추가 제공' },
  { id: 'kt-5g-130', carrier: 'KT', name: '초이스 프리미엄', price: 130000, category: 'adult', network: '5G', data: '완전 무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: 'VVIP 멤버십, 단말보험 할인, 스마트기기 1회선 무료' },
  { id: 'kt-5g-y-69', carrier: 'KT', name: '5G Y덤 69', price: 69000, category: 'youth', network: '5G', data: '110GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 34세 이하', benefit: '공유 데이터 2배 제공' },
  { id: 'kt-5g-junior-28', carrier: 'KT', name: '5G 주니어', price: 28000, category: 'child', network: '5G', data: '5GB+무제한', calls: '무제한(망내 2회선 무제한)', sms: '무제한', eligibility: '만 12세 이하', benefit: '안심 서비스 무료' },
  { id: 'kt-lte-data-on-69', carrier: 'KT', name: '데이터 ON 비디오', price: 69000, category: 'adult', network: 'LTE', data: '100GB+무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: '시즌 믹스 제공' },
  { id: 'u-5g-130', carrier: 'U+', name: '5G 시그니처', price: 130000, category: 'adult', network: '5G', data: '완전 무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: '넷플릭스+유튜브 프리미엄 팩, 스마트기기 2회선 무료' },
  { id: 'u-5g-youth-59', carrier: 'U+', name: '5G 청년 59', price: 59000, category: 'youth', network: '5G', data: '36GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 34세 이하', benefit: '유독 이용권 할인' },
  { id: 'u-5g-senior-39', carrier: 'U+', name: '5G 시니어 라이트+', price: 39000, category: 'senior', network: '5G', data: '10GB+무제한', calls: '무제한', sms: '무제한', eligibility: '만 65세 이상', benefit: '기초연금 할인 대상' },
  { id: 'u-lte-data-69', carrier: 'U+', name: '추가 요금 걱정 없는 데이터 69', price: 69000, category: 'adult', network: 'LTE', data: '무제한', calls: '무제한', sms: '무제한', eligibility: '누구나', benefit: 'U+모바일tv 이용권' },
];
