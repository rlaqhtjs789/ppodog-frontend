import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CreateDogInput, Dog } from './types';

const STORAGE_KEY = 'ppodog.dogs.v1';

/**
 * 강아지 서비스 인터페이스. 화면은 이 인터페이스에만 의존한다.
 * 지금은 로컬(AsyncStorage) 구현이고, 백엔드 연동 후 같은 인터페이스의
 * HTTP 구현(httpDogService)으로 교체하면 화면 코드는 한 줄도 안 바뀐다(PLAN 6-1).
 */
export interface DogService {
  list(): Promise<Dog[]>;
  create(input: CreateDogInput): Promise<Dog>;
  remove(id: string): Promise<void>;
}

async function readAll(): Promise<Dog[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Dog[]) : [];
}

async function writeAll(dogs: Dog[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dogs));
}

/** 게스트 모드용 로컬 구현 */
export const dogService: DogService = {
  async list() {
    return readAll();
  },
  async create(input) {
    const dogs = await readAll();
    const dog: Dog = {
      ...input,
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    await writeAll([...dogs, dog]);
    return dog;
  },
  async remove(id) {
    const dogs = await readAll();
    await writeAll(dogs.filter((d) => d.id !== id));
  },
};
