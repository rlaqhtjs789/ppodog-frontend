import type { CreateInquiryInput, Inquiry } from './types';

/**
 * 문의 서비스 — 문의(CS)는 서버 필요 화면(PLAN)이라 지금은 UI 프리뷰용.
 * 세션 내 메모리 저장소(앱 재시작 시 시드로 초기화)라 작성/삭제가 실제로 반영된다.
 * 백엔드(NestJS inquiries: GET /inquiries, GET/POST/DELETE :id)가 붙으면
 * dogService/walkService 처럼 내부 구현만 HTTP 로 교체(화면 코드 불변).
 */
export interface InquiryService {
  list(): Promise<Inquiry[]>;
  get(id: string): Promise<Inquiry | undefined>;
  create(input: CreateInquiryInput): Promise<Inquiry>;
  remove(id: string): Promise<void>;
}

const MOCK: Inquiry[] = [
  {
    id: '1',
    title: '산책 기록이 중간에 끊겼어요',
    status: 'answered',
    createdAt: '2026-07-12T19:02:00',
    body: '어제 저녁 산책 중에 앱이 꺼지면서 기록이 1.2km에서 멈췄어요. 걸은 건 2km가 넘는데... 복구할 수 있나요? 콩이 첫 장거리 산책이라 꼭 남기고 싶어요',
    attachments: ['스크린샷'],
    answers: [
      {
        author: '뽀독팀',
        official: true,
        createdAt: '2026-07-12T20:05:00',
        body: '안녕하세요, 뽀독팀이에요. 불편을 드려 죄송해요.\n\n백업된 GPS 로그를 확인해보니 마지막 지점까지 복구가 가능해요. 복구 처리해드렸으니 기록 탭에서 확인해보세요.\n\n같은 문제가 반복되면 휴대폰 설정 → 배터리 최적화에서 뽀독을 제외해주시면 좋아요.',
      },
    ],
  },
  {
    id: '2',
    title: '구독 결제 영수증이 필요해요',
    status: 'answered',
    createdAt: '2026-07-08T10:30:00',
    body: '연말정산에 쓰려고 하는데 구독 결제 영수증을 어디서 받을 수 있을까요?',
    answers: [
      {
        author: '뽀독팀',
        official: true,
        createdAt: '2026-07-08T14:12:00',
        body: '안녕하세요! 앱스토어 결제 영수증은 App Store → 계정 → 구입 항목에서 발급받으실 수 있어요. 필요하시면 결제 내역을 메일로도 보내드릴게요.',
      },
    ],
  },
  {
    id: '3',
    title: '다견 등록은 몇 마리까지 되나요?',
    status: 'pending',
    createdAt: '2026-07-14T09:15:00',
    body: '강아지 두 마리를 키우는데 각각 산책 기록을 따로 남기고 싶어요. 다견 등록은 몇 마리까지 가능한가요?',
    answers: [],
  },
];

// 세션 내 가변 저장소(시드 = MOCK 복제). 최신 문의가 위로 오도록 정렬.
let store: Inquiry[] = [...MOCK];

export const inquiryService: InquiryService = {
  async list() {
    return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) {
    return store.find((i) => i.id === id);
  },
  async create(input) {
    const inquiry: Inquiry = {
      id: `${Date.now()}`,
      title: input.title.trim(),
      body: input.body.trim(),
      category: input.category,
      status: 'pending',
      createdAt: new Date().toISOString(),
      answers: [],
    };
    store = [inquiry, ...store];
    return inquiry;
  },
  async remove(id) {
    store = store.filter((i) => i.id !== id);
  },
};
