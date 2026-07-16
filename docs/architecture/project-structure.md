# 프로젝트 구조 — 디렉토리별 역할

이 문서는 뽀독 앱 저장소의 **각 디렉토리/파일이 무슨 일을 하는지** 정리한다.
새 화면이나 기능을 추가할 때 "이건 어디에 둬야 하지?"의 기준이 된다.

```
ppodog/
├─ index.ts            ← Expo 엔트리포인트
├─ App.tsx             ← 앱 루트 컴포넌트
├─ app.json            ← Expo 앱 설정
├─ tsconfig.json       ← TS 설정 (@/* → src/* 별칭)
├─ assets/             ← 정적 에셋 (이미지·아이콘·영상)
├─ src/                ← 앱 소스 코드
└─ docs/               ← 문서
```

---

## 루트 파일

| 파일 | 역할 |
|---|---|
| `index.ts` | Expo 진입점. `registerRootComponent(App)` 으로 `App.tsx`를 등록한다. 보통 수정할 일 없음. |
| `App.tsx` | 앱 루트. **폰트 로드 → 영상 스플래시 → 실제 화면** 순서를 조율한다. 전역 Provider(SafeArea, Toast)도 여기서 감싼다. |
| `app.json` | Expo 설정. 앱 이름·아이콘·스플래시 배경색·플러그인(`expo-splash-screen`, `expo-video`)을 정의. 아이콘/스플래시를 바꾸려면 여기. |
| `metro.config.js` | Metro 번들러 설정. `.svg`를 컴포넌트로 import 하도록 `react-native-svg-transformer` 연결. |
| `declarations.d.ts` | `*.svg` import 를 위한 TypeScript 모듈 선언. |
| `tsconfig.json` | TypeScript strict 모드 + `@/*` → `src/*` 경로 별칭. |

---

## `assets/` — 정적 에셋

이미지·아이콘·영상 같은 바이너리 자원. 용도별로 하위 폴더로 나눠 둔다.

```
assets/
├─ branding/    로고 심볼·워드마크 (앱 화면 안에서 쓰는 로고)
├─ app-icon/    앱 아이콘 (스토어/런처용) + 파비콘
├─ icons/       UI 글리프 아이콘 SVG (화면 안 버튼·탭)
└─ splash/      스플래시 영상 + 정적 스플래시 이미지
```

> 파일별 용도는 [../assets/organization.md](../assets/organization.md) 참고.

---

## `src/` — 앱 소스

### `src/theme/` — 디자인 토큰

앱 전체가 참조하는 **디자인 상수의 단일 출처(single source of truth)**.
색·글꼴·간격을 여기서만 정의하고, 화면/컴포넌트는 하드코딩하지 않고 이 토큰을 가져다 쓴다.

| 파일 | 내용 |
|---|---|
| `colors.ts` | 브랜드 컬러 팔레트 + 의미 색(bg, text 등) 토큰 |
| `typography.ts` | 타이포 스케일(`typography`) + 글꼴 계열(`fontFamily`) |
| `layout.ts` | 간격(`spacing`)·모서리(`radius`)·터치 영역(`hitSize`)·그림자(`shadow`) |
| `useAppFonts.ts` | 브랜드 폰트(Jua) 로드 훅. `App.tsx`가 스플래시 유지 판단에 사용 |
| `index.ts` | 위 토큰을 재수출 + `theme` 통합 객체 제공 |

### `src/components/` — 재사용 컴포넌트

화면은 항상 이 컴포넌트들 위에서 조립한다. 성격에 따라 둘로 나뉜다.

```
components/
├─ base/     범용 UI 프리미티브 (Button, Card, Text, Chip, ListItem, …)
├─ brand/    브랜드 자산 컴포넌트 (PawLogo, Wordmark)
└─ index.ts  두 폴더를 묶어 한 곳에서 import 하게 하는 배럴
```

- **`base/`** — 어디서나 쓰는 기본 부품. 테마 토큰만 참조하고 브랜드에 종속되지 않음.
- **`brand/`** — 뽀독 정체성 그 자체(발도장 로고, 워드마크). 일반 UI와 섞이지 않게 분리.
- **`index.ts` (배럴 파일)** — `export * from './base'` 등으로 재수출해서,
  화면 코드가 `import { Button, PawLogo } from '@/components'` 한 줄로 가져오게 한다.
  각 하위 폴더의 `index.ts`도 같은 역할(폴더의 공개 API 창구).

> 디자인 시스템 규칙·토큰 사용법은 [../design-system/](../design-system/) 참고.

### `src/splash/` — 영상 스플래시

`VideoSplash.tsx` — 앱 위에 얹히는 풀스크린 영상 스플래시 컴포넌트.
네이티브 스플래시(정적 배경)를 영상으로 자연스럽게 인계하고, 재생이 끝나면 페이드아웃한다.

> 동작 원리는 [../features/splash-screen.md](../features/splash-screen.md) 참고.

### `src/showcase/` — 디자인 시스템 카탈로그

`DesignShowcase.tsx` — 만들어 둔 컴포넌트를 한 화면에 늘어놓고 눈으로 확인하는 **개발/디자인용 페이지**
(웹의 Storybook 같은 개념). **최종 사용자용 화면이 아니다.** 실제 화면을 만들면 여기 대신 그 화면을 띄우게 된다.

---

## 어디에 둘지 빠른 판단표

| 만들려는 것 | 위치 |
|---|---|
| 새 색·간격·글꼴 값 | `src/theme/` |
| 여러 화면에서 쓸 버튼·카드 같은 부품 | `src/components/base/` |
| 로고·워드마크 등 브랜드 자산 | `src/components/brand/` |
| 실제 앱 화면 (예: 산책 기록, 프로필) | `src/screens/` (신설 권장) |
| 아이콘·이미지·영상 | `assets/` 의 알맞은 하위 폴더 |
| 문서 | `docs/` 의 알맞은 카테고리 폴더 |
