import type { CreateDogDto } from './createDogDto';

/** PATCH 요청이므로 등록 필드를 모두 선택 값으로 취급한다. */
export type UpdateDogDto = Partial<CreateDogDto>;
