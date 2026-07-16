# 에셋 구성 (`assets/`)

이미지·아이콘·영상 같은 정적 자원. 용도별 하위 폴더로 나눠 관리한다.
로고/아이콘 원본은 Claude Design 프로젝트에서 내보낸 것이다.

```
assets/
├─ branding/    앱 화면 안에서 쓰는 로고
├─ app-icon/    앱 스토어/런처 아이콘 + 파비콘
├─ icons/       UI 글리프 아이콘 (앱 화면 안 버튼·탭·라벨)
└─ splash/      스플래시 영상 + 정적 스플래시 이미지
```

> `app-icon/` = 앱 정체성(스토어/런처) · `icons/` = 화면 안에서 쓰는 작은 UI 아이콘. 헷갈리지 않게 분리했다.

---

## branding/ — 로고

| 파일 | 용도 | 규격 |
|---|---|---|
| `symbol-green.png` / `.svg` | 심볼 (라이트 배경용) | 1024², 투명 |
| `symbol-white.png` / `.svg` | 심볼 (그린/다크 배경용) | 1024², 투명 |
| `logo-horizontal.png` | 가로형 록업 (심볼 + 뽀독 + PPODOG) | 흰 배경 |
| `logo-vertical.png` | 세로형 록업 | 흰 배경 |

> 앱 코드에서 로고가 필요하면 `symbol-*.svg`를 쓰거나 `@/components` 의 `PawLogo`/`Wordmark`를 쓴다.

---

## app-icon/ — 앱 아이콘 (스토어/런처)

| 파일 | 용도 | app.json 연결 |
|---|---|---|
| `ios-icon.png` | iOS 앱 아이콘 (풀블리드, OS가 라운드 마스킹) | `expo.icon` |
| `android-adaptive-foreground.png` | Android 어댑티브 아이콘 foreground 레이어 (세이프존 56%) | `android.adaptiveIcon.foregroundImage` |
| `favicon.png` | 웹 파비콘 (심볼 48px) | `web.favicon` |
| `android-round-preview.png` | Android 원형 마스크 **미리보기** (참고용, 빌드에 미사용) | — |

Android 어댑티브 아이콘 배경은 이미지가 아니라 단색 `#3DA35D` (`android.adaptiveIcon.backgroundColor`).

---

## icons/ — UI 글리프 아이콘 (27종)

앱 화면 안에서 쓰는 라인/채움 아이콘 SVG. 모두 24×24 viewBox(브랜드 발도장은 116×116),
`currentColor` 기반이라 색만 넘겨 쓰면 된다. 스트로크 아이콘은 2px, round cap/join 통일.

| 그룹 | 아이콘 |
|---|---|
| 브랜드 | `paw` · `paw-leaf` · `paw-tab` |
| 탭바 | `home` · `calendar` · `paw-tab` |
| 내비/헤더 | `chevron-back` · `chevron-right` · `bell` · `bell-outline` |
| 액션 | `plus` · `pencil` · `camera` · `send` · `check` · `save` |
| 메뉴/설정 | `gear` · `credit-card` · `chat` |
| 산책/컨디션 | `sun` · `drop` · `poop` · `pause` · `location-pin` |
| 등록 플로우 | `cake` · `male` · `female` · `dog` |

### 사용법 — 이미 배선됨 ✅

이 SVG들은 `react-native-svg-transformer`로 **컴포넌트처럼 로드**된다.
화면에서는 `Icon` 컴포넌트로 이름만 넘겨 쓴다:

```tsx
import { Icon } from '@/components';

<Icon name="dog" size={24} color={colors.green500} />
```

- 파일명 = 아이콘 이름 (`dog.svg` → `name="dog"`)
- 모든 SVG는 `currentColor` 기반 → `color` prop으로 라인/채움 모두 recolor
- 새 아이콘 추가: `assets/icons/`에 `.svg` 넣고 `src/components/base/Icon.tsx`의 `ICONS` 맵에 한 줄 추가

관련 설정: `metro.config.js`(트랜스포머), `declarations.d.ts`(`*.svg` 타입 선언).

---

## splash/ — 스플래시

| 파일 | 용도 |
|---|---|
| `splash-video.mp4` | **실제 사용하는** 영상 스플래시 (1080×1920, 4초, 무음) |
| `splash-light.png` | 정적 스플래시 시안 (라이트) — 참고용 |
| `splash-green.png` | 정적 스플래시 시안 (그린) — 참고용 |

> 영상 스플래시 동작은 [../features/splash-screen.md](../features/splash-screen.md) 참고.
> 네이티브 스플래시 자체는 이미지 없이 단색 배경(`#F7FAF8`)만 쓰므로, 위 정적 PNG는 시안/대안일 뿐 빌드에는 들어가지 않는다.

---

## 에셋 교체 시 주의

- **경로를 유지**하면 코드/설정 수정 없이 파일만 바꾸면 된다 (예: `splash-video.mp4`).
- 앱 아이콘·스플래시 배경을 바꾸려면 `app.json`도 함께 확인한다.
- 원본 로고/아이콘은 Claude Design 프로젝트에 보관되어 있다 (재내보내기 가능).
