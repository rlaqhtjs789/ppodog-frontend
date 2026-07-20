/**
 * 강아지 도메인 타입. UI가 먼저 확정하는 이 모양이 그대로
 * NestJS/Prisma 스키마 초안이 된다(PLAN 6-1). 서버 연동 후 dto와 분리될 수 있음.
 */
export type DogGender = 'male' | 'female';

export interface Dog {
  id: string;
  name: string;
  breed: string;
  /** ISO date (YYYY-MM-DD). 나이는 이 값으로 계산 */
  birthday?: string;
  gender?: DogGender;
  neutered?: boolean;
  weightKg?: number;
  createdAt: string;
}

/** 등록 스텝(S2)에서 모으는 입력. id/createdAt은 저장 시 생성 */
export type CreateDogInput = Omit<Dog, 'id' | 'createdAt'>;
