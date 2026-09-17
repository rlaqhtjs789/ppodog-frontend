import { apiRequest } from '@/lib/api';
import type { JwtPayloadDto, KakaoLoginDto, LoginResponseDto } from './dto';

export const authApi = {
  kakaoLogin(dto: KakaoLoginDto): Promise<LoginResponseDto> {
    return apiRequest<LoginResponseDto>('/auth/kakao', {
      method: 'POST',
      body: dto,
    });
  },

  getMe(accessToken?: string): Promise<JwtPayloadDto> {
    return apiRequest<JwtPayloadDto>('/auth/me', {
      accessToken,
    });
  },
};
