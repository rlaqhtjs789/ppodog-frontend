# 🐾 뽀독 (PPODOG)

> 강아지 산책기록 앱 — Expo(React Native) 모바일 클라이언트

**뽀독**은 강아지 산책을 기록하고, 그 기록이 쌓이는 재미와 건강관리를 제공하는 모바일 앱입니다.
브랜드 무드는 "토스처럼 깔끔한데 잔디밭 냄새 나는" — **화이트 + 그린** 팔레트에 발도장(paw) 심볼을 씁니다.

이 저장소는 **앱 프론트엔드(Expo/RN)** 입니다. (백엔드 API 서버는 별도 저장소)

---

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프레임워크 | [Expo](https://docs.expo.dev/versions/v57.0.0/) SDK **57** · React Native 0.86 · React 19.2 |
| 언어 | TypeScript 6 (strict) |
| 브랜드 폰트 | Jua (`@expo-google-fonts/jua`) |
| 벡터 | `react-native-svg` |
| 영상 스플래시 | `expo-video` + `expo-splash-screen` |
| 레이아웃 | `react-native-safe-area-context` |

---

## 시작하기

### 사전 준비
- Node.js LTS
- iOS 시뮬레이터(Xcode) 또는 Android 에뮬레이터(Android Studio), 혹은 실기기 + [Expo Go](https://expo.dev/go)

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm start          # Metro 번들러 시작 (QR로 Expo Go 연결)
npm run ios        # iOS 네이티브 빌드 후 실행 (expo run:ios)
npm run android    # Android 네이티브 빌드 후 실행 (expo run:android)
npm run web        # 웹에서 실행
```

> 영상 스플래시(`expo-video`)는 네이티브 모듈이라 **Expo Go에서 일부 동작이 다를 수 있고**,
> 실제 동작은 `npm run ios` / `npm run android`(개발 빌드)에서 확인하는 것을 권장합니다.

### 타입 체크

```bash
npx tsc --noEmit
```

---

## 프로젝트 구조 (요약)

```
ppodog/
├─ App.tsx              앱 루트 — 폰트 로드 → 영상 스플래시 → 화면
├─ index.ts             Expo 엔트리 (registerRootComponent)
├─ app.json             Expo 설정 (아이콘 · 스플래시 · 플러그인)
├─ assets/              이미지 · 아이콘 · 스플래시 영상 (→ docs/assets 참고)
├─ src/
│  ├─ theme/            디자인 토큰 (컬러 · 타이포 · 간격 · 폰트)
│  ├─ components/       재사용 컴포넌트 (base 프리미티브 + brand 로고)
│  ├─ splash/           영상 스플래시 컴포넌트
│  └─ showcase/         디자인 시스템 카탈로그 (개발용)
└─ docs/                상세 문서
```

각 디렉토리의 역할과 규칙은 **[docs/](./docs/)** 에 카테고리별로 정리되어 있습니다.

- [architecture/project-structure.md](./docs/architecture/project-structure.md) — 디렉토리별 역할 전체
- [design-system/](./docs/design-system/) — 테마 토큰 · 컴포넌트 시스템
- [features/splash-screen.md](./docs/features/splash-screen.md) — 영상 스플래시 동작 원리
- [assets/organization.md](./docs/assets/organization.md) — 에셋 폴더 구성과 용도

---

## 브랜드 컬러

| 이름 | 값 | 용도 |
|---|---|---|
| Green 500 | `#3DA35D` | 메인 |
| Green 700 | `#1F6B3E` | 딥 / 워드마크 |
| Light Green | `#E8F5EC` | 배경 톤 |
| Off White | `#F7FAF8` | 스플래시 / 베이스 배경 |
| Coral | `#FF8A65` | 포인트 (뱃지·결제 등 특별한 순간에만) |
