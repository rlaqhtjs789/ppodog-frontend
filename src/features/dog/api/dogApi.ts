import { apiRequest } from '@/lib/api';
import type { CreateDogDto, DogDto, UpdateDogDto } from './dto';

const dogPath = (id: string): `/${string}` => `/dogs/${encodeURIComponent(id)}`;

export const dogApi = {
  create(dto: CreateDogDto): Promise<DogDto> {
    return apiRequest<DogDto>('/dogs', {
      method: 'POST',
      body: dto,
    });
  },

  findAll(): Promise<DogDto[]> {
    return apiRequest<DogDto[]>('/dogs');
  },

  findOne(id: string): Promise<DogDto> {
    return apiRequest<DogDto>(dogPath(id));
  },

  update(id: string, dto: UpdateDogDto): Promise<DogDto> {
    return apiRequest<DogDto>(dogPath(id), {
      method: 'PATCH',
      body: dto,
    });
  },

  remove(id: string): Promise<DogDto> {
    return apiRequest<DogDto>(dogPath(id), {
      method: 'DELETE',
    });
  },
};
