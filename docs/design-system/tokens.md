# 디자인 토큰 (`src/theme/`)

앱 전체가 참조하는 디자인 상수의 단일 출처. 화면/컴포넌트는 이 값을 하드코딩하지 않고 가져다 쓴다.

---

## 컬러 (`colors.ts`)

| 그룹 | 토큰 | 값 | 용도 |
|---|---|---|---|
| 브랜드 그린 | `green500` | `#3DA35D` | 메인 |
| | `green700` | `#1F6B3E` | 딥 / 워드마크·강조 |
| | `green100` | `#E8F5EC` | 라이트 배경 |
| | `green050` | `#F0F5F1` | 비활성 배경 |
| 포인트 | `coral` | `#FF8A65` | 뱃지·첫 산책·구독 CTA 등 **특별한 순간에만** |
| 표면 | `bg` / `surface` / `border` | `#F7FAF8` / `#FFF` / `#E3EDE6` | 앱 배경 / 카드 / 테두리 |
| 텍스트 | `text900` / `text600` / `text400` | | 강조 / 보조 / 뮤트 |
| On-color | `onGreen` / `onGreenMuted` | | 그린 배경 위 텍스트 |
| 소셜 | `kakao` / `apple` | | 로그인 버튼 |

---

## 타이포그래피 (`typography.ts`)

두 글꼴 계열을 역할로 나눈다:

- **`fontFamily.ui`** — UI 전체(본문·버튼·설정). 현재 `undefined`(시스템 폰트, 한글 렌더링 양호).
  Pretendard를 번들하면 이 값만 `'Pretendard'`로 바꾸면 전체 적용.
- **`fontFamily.brand`** — Jua. **감정 피크 순간에만**(완료 카드·스탯 숫자·스플래시).

variant:

- UI(Pretendard): `h1` `h2` `title` `body` `bodyStrong` `caption` `label`
- 브랜드(Jua): `brand` `brandTitle` `stat`

---

## 레이아웃 (`layout.ts`)

- `spacing` — **4pt 그리드** (`xs`4 · `sm`8 · `md`12 · `lg`16 · `xl`20 · `xxl`24 · `xxxl`32)
- `radius` — `sm`10 ~ `card`20 · `sheet`24 · `pill`999
- `hitSize.min` — 터치 타깃 최소 **44pt**
- `shadow` — 그린 틴트 그림자(`card` / `primary` / `sheet`), iOS/Android 분기 포함

---

## 사용법

```ts
import { colors, spacing, radius, typography } from '@/theme';
// 또는 통합 객체
import { theme } from '@/theme';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.xxl,
  },
});
```
