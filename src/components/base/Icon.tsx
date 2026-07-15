import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme';

/** 앱 전역에서 쓰는 라인 아이콘 세트 (디자인 시스템 탭바·헤더 기준) */
export type IconName =
  | 'home' // 둥근 집 — 홈 탭
  | 'calendar' // 기록 탭
  | 'paws' // "나의 뽀독" 탭 (발도장 + 사람들)
  | 'bell' // 알림
  | 'chevron-left' // 뒤로
  | 'chevron-right' // 리스트 이동
  | 'share'
  | 'plus'
  | 'close';

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  /** 채움형(bell/paws) 아이콘 여부와 무관하게 currentColor 역할 */
  strokeWidth?: number;
};

export function Icon({ name, size = 24, color = colors.text900, strokeWidth = 2 }: IconProps) {
  const stroke = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && (
        <>
          <Path d="M4.5 11.5 L10.9 5.4 Q12 4.4 13.1 5.4 L19.5 11.5" {...stroke} />
          <Path d="M6.3 10 V16.6 Q6.3 19.3 9 19.3 H15 Q17.7 19.3 17.7 16.6 V10" {...stroke} />
          <Path d="M10 19.3 V16 Q10 14.3 12 14.3 Q14 14.3 14 16 V19.3" {...stroke} />
        </>
      )}
      {name === 'calendar' && (
        <>
          <Rect x={3.5} y={5} width={17} height={15.5} rx={3} stroke={color} strokeWidth={strokeWidth} fill="none" />
          <Line x1={3.5} y1={10} x2={20.5} y2={10} stroke={color} strokeWidth={strokeWidth} />
          <Line x1={8} y1={3} x2={8} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1={16} y1={3} x2={16} y2={6.5} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx={12} cy={15} r={1.8} fill={color} />
        </>
      )}
      {name === 'paws' && (
        <>
          <Circle cx={6.5} cy={10} r={2.1} fill={color} />
          <Circle cx={12} cy={7.5} r={2.1} fill={color} />
          <Circle cx={17.5} cy={10} r={2.1} fill={color} />
          <Ellipse cx={12} cy={16} rx={4.6} ry={3.9} fill={color} />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path
            d="M12 2.5a1 1 0 0 1 1 1v0.98A6.5 6.5 0 0 1 18.5 11v3.1l1.5 2.9a1 1 0 0 1-.89 1.46H4.89A1 1 0 0 1 4 16.9l1.5-2.9V11a6.5 6.5 0 0 1 5.5-6.52V3.5a1 1 0 0 1 1-1Z"
            fill={color}
          />
          <Path d="M9.6 19.4a2.4 2.4 0 0 0 4.8 0Z" fill={color} />
        </>
      )}
      {name === 'chevron-left' && <Path d="M15 4L7 12l8 8" {...stroke} strokeWidth={2.6} />}
      {name === 'chevron-right' && <Path d="M9 4l8 8-8 8" {...stroke} strokeWidth={2.6} />}
      {name === 'share' && (
        <>
          <Path d="M12 3v12" {...stroke} />
          <Path d="M8 7l4-4 4 4" {...stroke} />
          <Path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" {...stroke} />
        </>
      )}
      {name === 'plus' && (
        <>
          <Line x1={12} y1={5} x2={12} y2={19} {...stroke} />
          <Line x1={5} y1={12} x2={19} y2={12} {...stroke} />
        </>
      )}
      {name === 'close' && (
        <>
          <Line x1={6} y1={6} x2={18} y2={18} {...stroke} />
          <Line x1={18} y1={6} x2={6} y2={18} {...stroke} />
        </>
      )}
    </Svg>
  );
}
