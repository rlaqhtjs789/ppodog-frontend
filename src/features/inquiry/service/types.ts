/** 문의(CS) 도메인 타입 — 백엔드 inquiries 모듈과 1:1. */

export type InquiryStatus = 'answered' | 'pending';

export interface InquiryAnswer {
  /** 답변자 표시명(예: 뽀독팀) */
  author: string;
  /** 공식 답변 뱃지 표시 */
  official?: boolean;
  createdAt: string; // ISO
  body: string;
}

export interface Inquiry {
  id: string;
  title: string;
  body: string;
  /** 문의 유형(산책 기록/구독·결제/계정/오류 신고/기타) — 목록·상세엔 표시 안 하고 분류용 */
  category?: string;
  status: InquiryStatus;
  createdAt: string; // ISO
  /** 첨부 라벨(스크린샷 등) — 실제 이미지 업로드는 백엔드(R2) 단계 */
  attachments?: string[];
  answers: InquiryAnswer[];
}

/** 새 문의 작성 입력(시트5) */
export interface CreateInquiryInput {
  title: string;
  body: string;
  category?: string;
}
