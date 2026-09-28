import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError } from '@/lib/api';
import { authSession } from '@/features/auth/session';
import { dogApi, type CreateDogDto, type DogDto, type UpdateDogDto } from '../api';
import type { CreateDogInput, Dog } from './types';

const STORAGE_KEY = 'ppodog.dogs.v1';

/**
 * 게스트(로컬) 모드는 최초 등록한 강아지 1마리만 보관한다.
 * 다견 지원은 계정 연동 + 뽀독 플러스 이후 기능(PLAN F4 / 수익모델). 서버 구현으로 교체될 때 완화된다.
 *
 * TODO(계정 연동 후): 연동 시 이 캡을 완화(계정별 다견 허용). 마이 "강아지 추가"가 이 조건에 맞물려
 * 등록 모달을 열도록 함께 전환한다(src/screens/my/MyScreen.tsx 의 TODO 참고).
 */
const GUEST_MAX_DOGS = 1;

function fromDto(dto: DogDto): Dog {
  return {
    ...dto,
    birthday: dto.birthday.slice(0, 10),
    gender: dto.gender === 'MALE' ? 'male' : 'female',
  };
}

function toDto(input: Partial<CreateDogInput>): UpdateDogDto {
  return {
    name: input.name,
    breed: input.breed,
    birthday: input.birthday ? `${input.birthday}T00:00:00.000Z` : undefined,
    gender: input.gender?.toUpperCase() as CreateDogDto['gender'] | undefined,
    weightKg: input.weightKg,
    neutered: input.neutered,
  };
}

/**
 * 강아지 서비스 인터페이스. 화면은 이 인터페이스에만 의존한다.
 * 지금은 로컬(AsyncStorage) 구현이고, 백엔드 연동 후 같은 인터페이스의
 * HTTP 구현(httpDogService)으로 교체하면 화면 코드는 한 줄도 안 바뀐다(PLAN 6-1).
 */
export interface DogService {
  list(): Promise<Dog[]>;
  get(id: string): Promise<Dog | null>;
  create(input: CreateDogInput): Promise<Dog>;
  /** 일부 필드만 수정(S2-E 프로필 편집). id/createdAt 은 못 바꾼다. */
  update(id: string, patch: Partial<CreateDogInput>): Promise<Dog | null>;
  remove(id: string): Promise<void>;
}

async function readAll(): Promise<Dog[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const dogs = raw ? (JSON.parse(raw) as Dog[]) : [];
  // 게스트 단일 강아지 불변식: 과거에 여러 마리가 쌓였더라도(반복 등록 테스트 등)
  // 최초 등록분만 남기고 정리(self-heal)한 뒤 반환한다.
  if (dogs.length > GUEST_MAX_DOGS) {
    const kept = [...dogs]
      .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
      .slice(0, GUEST_MAX_DOGS);
    await writeAll(kept);
    return kept;
  }
  return dogs;
}

async function writeAll(dogs: Dog[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dogs));
}

/** 게스트는 로컬 저장소, 로그인 상태는 서버 Dog API를 사용한다. */
export const dogService: DogService = {
  async list() {
    if (await authSession.getToken()) return (await dogApi.findAll()).map(fromDto);
    return readAll();
  },
  async get(id) {
    if (await authSession.getToken()) {
      try {
        return fromDto(await dogApi.findOne(id));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    }
    const dogs = await readAll();
    return dogs.find((d) => d.id === id) ?? null;
  },
  async create(input) {
    if (await authSession.getToken()) {
      if (!input.birthday || !input.gender || input.weightKg == null) {
        throw new Error('생년월일, 성별, 몸무게를 입력해 주세요.');
      }
      return fromDto(await dogApi.create(toDto({ ...input, neutered: input.neutered ?? false }) as CreateDogDto));
    }
    const dogs = await readAll(); // 이미 최대 1마리로 정리된 목록
    // 게스트는 최초 1마리만 — 이미 있으면 새로 추가하지 않고 기존 강아지를 그대로 유지한다.
    if (dogs.length >= GUEST_MAX_DOGS) return dogs[0];
    const dog: Dog = {
      ...input,
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    await writeAll([...dogs, dog]);
    return dog;
  },
  async update(id, patch) {
    if (await authSession.getToken()) {
      try {
        return fromDto(await dogApi.update(id, toDto(patch)));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    }
    const dogs = await readAll();
    const idx = dogs.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const updated: Dog = { ...dogs[idx], ...patch };
    const next = [...dogs];
    next[idx] = updated;
    await writeAll(next);
    return updated;
  },
  async remove(id) {
    if (await authSession.getToken()) {
      await dogApi.remove(id);
      return;
    }
    const dogs = await readAll();
    await writeAll(dogs.filter((d) => d.id !== id));
  },
};
