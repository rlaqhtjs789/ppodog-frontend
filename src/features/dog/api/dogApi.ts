import { apiRequest } from '@/lib/api';
import { authSession } from '@/features/auth/session';
import type { CreateDogDto, DogDto, UpdateDogDto } from './dto';

const dogPath = (id: string): `/${string}` => `/dogs/${encodeURIComponent(id)}`;

async function authorizedRequest<T>(path: `/${string}`, options: Parameters<typeof apiRequest<T>>[1] = {}): Promise<T> {
  const accessToken = await authSession.getToken();
  if (!accessToken) throw new Error('로그인이 필요합니다.');
  return apiRequest<T>(path, { ...options, accessToken });
}

export const dogApi = {
  create(dto: CreateDogDto): Promise<DogDto> {
    return authorizedRequest<DogDto>('/dogs', {
      method: 'POST',
      body: dto,
    });
  },

  findAll(): Promise<DogDto[]> {
    return authorizedRequest<DogDto[]>('/dogs');
  },

  findOne(id: string): Promise<DogDto> {
    return authorizedRequest<DogDto>(dogPath(id));
  },

  update(id: string, dto: UpdateDogDto): Promise<DogDto> {
    return authorizedRequest<DogDto>(dogPath(id), {
      method: 'PATCH',
      body: dto,
    });
  },

  remove(id: string): Promise<DogDto> {
    return authorizedRequest<DogDto>(dogPath(id), {
      method: 'DELETE',
    });
  },
};
