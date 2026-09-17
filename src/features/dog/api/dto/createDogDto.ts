import type { DogGenderDto } from './dogDto';

export interface CreateDogDto {
  name: string;
  breed: string;
  weightKg: number;
  /** ISO 8601 date-time */
  birthday: string;
  gender: DogGenderDto;
  neutered: boolean;
}
