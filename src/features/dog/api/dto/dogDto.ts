export type DogGenderDto = 'MALE' | 'FEMALE';

export interface DogDto {
  id: string;
  name: string;
  breed: string;
  weightKg: number;
  /** ISO 8601 date-time */
  birthday: string;
  gender: DogGenderDto;
  neutered: boolean;
  /** ISO 8601 date-time */
  createdAt: string;
}
