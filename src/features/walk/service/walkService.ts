import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CreateWalkInput, Walk } from './types';

const STORAGE_KEY = 'ppodog.walks.v1';

/**
 * 산책 서비스 인터페이스. dogService와 동일 원칙 — 로컬 구현이며
 * 백엔드 연동 시 HTTP 구현으로 교체(화면 불변).
 */
export interface WalkService {
  list(): Promise<Walk[]>;
  get(id: string): Promise<Walk | undefined>;
  create(input: CreateWalkInput): Promise<Walk>;
  /** 일부 필드만 수정(S7 오늘 컨디션 등). id/createdAt 은 못 바꾼다. */
  update(id: string, patch: Partial<CreateWalkInput>): Promise<Walk | undefined>;
  /** 산책 기록 삭제(S7-2 기록 상세). */
  remove(id: string): Promise<void>;
}

async function readAll(): Promise<Walk[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Walk[]) : [];
}

async function writeAll(walks: Walk[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(walks));
}

/** 게스트 모드용 로컬 구현 */
export const walkService: WalkService = {
  async list() {
    return readAll();
  },
  async get(id) {
    const walks = await readAll();
    return walks.find((w) => w.id === id);
  },
  async create(input) {
    const walks = await readAll();
    const walk: Walk = {
      ...input,
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    await writeAll([...walks, walk]);
    return walk;
  },
  async update(id, patch) {
    const walks = await readAll();
    const idx = walks.findIndex((w) => w.id === id);
    if (idx === -1) return undefined;
    const updated: Walk = { ...walks[idx], ...patch };
    const next = [...walks];
    next[idx] = updated;
    await writeAll(next);
    return updated;
  },
  async remove(id) {
    const walks = await readAll();
    await writeAll(walks.filter((w) => w.id !== id));
  },
};
