import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import { colors } from '../../theme';

// UI 글리프 아이콘 — assets/icons/*.svg 를 react-native-svg-transformer 로 컴포넌트로 로드.
// 모든 SVG 는 currentColor 기반이라 color prop 으로 색을 넘긴다.
import Bell from '../../../assets/icons/bell.svg';
import BellOutline from '../../../assets/icons/bell-outline.svg';
import Cake from '../../../assets/icons/cake.svg';
import Calendar from '../../../assets/icons/calendar.svg';
import Camera from '../../../assets/icons/camera.svg';
import Chat from '../../../assets/icons/chat.svg';
import Check from '../../../assets/icons/check.svg';
import ChevronBack from '../../../assets/icons/chevron-back.svg';
import ChevronRight from '../../../assets/icons/chevron-right.svg';
import CreditCard from '../../../assets/icons/credit-card.svg';
import Dog from '../../../assets/icons/dog.svg';
import Drop from '../../../assets/icons/drop.svg';
import Female from '../../../assets/icons/female.svg';
import Gear from '../../../assets/icons/gear.svg';
import Home from '../../../assets/icons/home.svg';
import LocationPin from '../../../assets/icons/location-pin.svg';
import Male from '../../../assets/icons/male.svg';
import Pause from '../../../assets/icons/pause.svg';
import Paw from '../../../assets/icons/paw.svg';
import PawLeaf from '../../../assets/icons/paw-leaf.svg';
import PawTab from '../../../assets/icons/paw-tab.svg';
import Pencil from '../../../assets/icons/pencil.svg';
import Plus from '../../../assets/icons/plus.svg';
import Poop from '../../../assets/icons/poop.svg';
import Save from '../../../assets/icons/save.svg';
import Send from '../../../assets/icons/send.svg';
import Sun from '../../../assets/icons/sun.svg';
import Trash from '../../../assets/icons/trash.svg';

/** assets/icons 의 파일명과 1:1로 매칭되는 아이콘 이름 */
const ICONS = {
  bell: Bell,
  'bell-outline': BellOutline,
  cake: Cake,
  calendar: Calendar,
  camera: Camera,
  chat: Chat,
  check: Check,
  'chevron-back': ChevronBack,
  'chevron-right': ChevronRight,
  'credit-card': CreditCard,
  dog: Dog,
  drop: Drop,
  female: Female,
  gear: Gear,
  home: Home,
  'location-pin': LocationPin,
  male: Male,
  pause: Pause,
  paw: Paw,
  'paw-leaf': PawLeaf,
  'paw-tab': PawTab,
  pencil: Pencil,
  plus: Plus,
  poop: Poop,
  save: Save,
  send: Send,
  sun: Sun,
  trash: Trash,
} satisfies Record<string, FC<SvgProps>>;

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/** 앱 전역 아이콘. 색은 currentColor 로 전달되어 라인/채움 아이콘 모두에 적용된다. */
export function Icon({ name, size = 24, color = colors.text900 }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph width={size} height={size} color={color} />;
}
