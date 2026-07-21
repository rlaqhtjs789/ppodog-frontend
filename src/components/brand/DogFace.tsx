import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

export type DogFaceProps = {
  /** 렌더 크기(pt). 정사각. 기본 40 */
  size?: number;
};

/**
 * 강아지 얼굴 아바타 일러스트 (디자인 프레임 그대로 — 마이·프로필 편집·강아지 선택 공용).
 * 보통 green100 원형 배경 위에 얹어 쓴다.
 */
export function DogFace({ size = 40 }: DogFaceProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Ellipse cx={32} cy={40} rx={17} ry={15} fill="#C98A5E" />
      <Ellipse cx={32} cy={45} rx={9} ry={8} fill="#F2D9C2" />
      <Path d="M14 20 Q10 34 20 34 Q22 24 24 22 Z" fill="#A66B42" />
      <Path d="M50 20 Q54 34 44 34 Q42 24 40 22 Z" fill="#A66B42" />
      <Circle cx={26} cy={38} r={2.4} fill="#3A2A1E" />
      <Circle cx={38} cy={38} r={2.4} fill="#3A2A1E" />
      <Ellipse cx={32} cy={44} rx={3} ry={2.2} fill="#3A2A1E" />
    </Svg>
  );
}
