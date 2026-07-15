# 컴포넌트 (`src/components/`)

화면은 항상 이 컴포넌트들 위에서 조립한다. 성격에 따라 `base/`와 `brand/`로 나뉜다.

---

## base/ — 범용 프리미티브

브랜드에 종속되지 않고 어디서나 쓰는 부품. [토큰](./tokens.md)만 참조한다.

`Text` · `Button` · `Card` · `ListItem` · `Chip` · `Stepper` · `PawWeek` · `Divider` ·
`Icon` · `IconButton` · `MainHeader`/`TitleHeader` · `BottomSheet` · `ConfirmDialog` · `Toast`(`ToastProvider`/`useToast`)

---

## brand/ — 브랜드 자산

- **`PawLogo`** — 발도장 심볼 (`variant`: green/white, `size`)
- **`Wordmark`** — 심볼 + "뽀독 / PPODOG" 록업 (온보딩·스플래시용)

> 참고: 현재 `PawLogo`는 SVG path를 코드로 근사해 그린다. `assets/branding/symbol-*.svg`
> (디자인된 실제 심볼)로 교체하면 앱 안 로고를 브랜드 자산과 완전히 일치시킬 수 있다.

---

## import 규칙 — 배럴 파일

각 폴더의 `index.ts`가 공개 API 창구다. 화면 코드는 개별 파일 경로가 아니라 폴더에서 가져온다:

```ts
// 권장
import { Button, Card, PawLogo, useToast } from '@/components';

// 지양 (내부 경로 직접 참조)
import { Button } from '@/components/base/Button';
```

---

## 새 컴포넌트 추가 절차

1. 범용이면 `base/`, 브랜드 자산이면 `brand/`에 파일 생성
2. 색·간격은 [토큰](./tokens.md)에서 가져다 쓴다 (하드코딩 금지)
3. 해당 폴더 `index.ts`에 export 추가
4. `src/showcase/DesignShowcase.tsx`에 넣어 눈으로 확인
