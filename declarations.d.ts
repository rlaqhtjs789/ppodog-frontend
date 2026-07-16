// *.svg 파일을 React 컴포넌트로 import 할 수 있게 하는 타입 선언
// (react-native-svg-transformer + metro.config.js 와 함께 동작)
declare module '*.svg' {
  import type React from 'react';
  import type { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}
