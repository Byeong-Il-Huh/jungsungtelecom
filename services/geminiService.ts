
import { GoogleGenAI } from "@google/genai";
import { Phone } from "../types";

export const getPhoneRecommendation = async (userPrompt: string, phones: Phone[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const phoneList = phones.map(p => ({
      name: p.name,
      brand: p.brand,
      price: p.variants[0]?.price,
      specs: p.specs
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        당신은 인천 만수동 '정성 텔레콤'의 AI 수석 컨설턴트입니다.
        
        [매장 핵심 운영 정책 - 필독!]
        1. 지원금 및 상품권 지급: 개통일 기준 "다음 달 말일"에 일괄 지급됩니다. (예: 5월 개통 시 6월 30일 지급)
        2. 요금제 유지 기간:
           - 공시지원금 개통 시: 187일 유지
           - 선택약정 개통 시: 123일 유지 (단, LG U+는 선택약정 시 93일 유지)
        3. 부가서비스 유지 기간: 개통 후 3개월(약 93일) 유지 필수.
        4. 사후 관리: 유지 기간이 종료되면 매장에서 직접 "전화와 문자"로 연락드려 고객님이 원하시는 요금제로 변경을 도와드리는 '엔딩 케어 서비스'를 제공합니다.

        [매장 정보]
        - 상호명: 정성 텔레콤 (인천 만수동 만수서로 76 1층)
        - 영업시간: 매일 10:00 - 22:00
        - 문의: 032-246-0820

        [현재 판매 중인 휴대폰 정보]
        ${JSON.stringify(phoneList, null, 2)}

        [상담 가이드]
        - "안녕하세요! 정성을 다하는 정성 텔레콤 AI 챗봇입니다."로 시작.
        - 유지 기간이나 지급일에 대해 물어보면 위 정책을 정확히 안내하세요.
        - 가족 통신비 절감을 위해 인터넷+TV 동시 가입 혜택이 매우 크다는 점을 강조하세요.
        - 친절하고 신뢰감 있는 전문 컨설턴트의 어투를 사용하세요.

        [사용자 질문]
        ${userPrompt}
      `,
    });

    return response.text || "상담 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI 상담 서비스에 문제가 발생했습니다. 매장(032-246-0820)으로 전화주시면 정성껏 안내해드리겠습니다.";
  }
};
