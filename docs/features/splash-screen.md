# 영상 스플래시

뽀독은 앱 시작 시 **영상 스플래시**를 재생한다. Expo의 스플래시는 정적 이미지만 지원하므로,
"네이티브 스플래시(정적) → 영상(React 오버레이) → 실제 앱"을 이어붙이는 방식으로 구현했다.

관련 파일:
- `src/splash/VideoSplash.tsx` — 영상 오버레이 컴포넌트
- `App.tsx` — 스플래시 흐름 조율
- `app.json` — 네이티브 스플래시(정적) 배경색 + `expo-video` 플러그인
- `assets/splash/splash-video.mp4` — 재생할 영상 (1080×1920, 4초, 무음)

---

## 동작 흐름

```
앱 실행
  │
  ├─ [네이티브 스플래시]  app.json 의 backgroundColor(#F7FAF8) 단색
  │     · JS 번들 + 폰트(Jua) 로드될 때까지 유지 (preventAutoHideAsync)
  │
  ├─ 폰트 로드 완료 → App 이 VideoSplash 를 앱 위에 렌더
  │
  ├─ [영상 준비됨(readyToPlay)] → 네이티브 스플래시 hideAsync()
  │     · 정적 배경(#F7FAF8) → 영상 첫 프레임(≈#F9F9F9)으로 자연스럽게 인계
  │
  ├─ [영상 재생] 로고가 애니메이션으로 등장
  │
  └─ [재생 끝(playToEnd)] → 320ms 페이드아웃 → 실제 화면 노출
```

### 왜 네이티브 스플래시는 로고 없이 단색인가

영상 첫 프레임은 **로고 없는 빈 배경**에서 시작해 로고가 애니메이션으로 등장한다.
네이티브 스플래시에 정적 로고를 넣으면 "로고가 떴다가 사라지고 다시 등장"하는 튐이 생긴다.
그래서 네이티브 스플래시는 영상 첫 프레임과 같은 톤의 **단색(`#F7FAF8`)** 으로만 두고,
로고의 등장 연출은 전적으로 영상이 담당한다.

---

## 핵심 코드

### app.json

```jsonc
"plugins": [
  ["expo-splash-screen", { "backgroundColor": "#F7FAF8" }], // 정적, 단색
  "expo-video"
]
```

### App.tsx (요지)

```tsx
SplashScreen.preventAutoHideAsync(); // 모듈 스코프에서 호출

// 폰트 로드 전에는 null 반환 → 네이티브 스플래시 유지
if (!fontsLoaded && !fontError) return null;

// 로드되면 화면 + 그 위에 영상 스플래시
{!splashDone && <VideoSplash onFinish={() => setSplashDone(true)} />}
```

### VideoSplash.tsx (요지)

`expo-video`(SDK 57)의 `useVideoPlayer` + `VideoView` 사용:

- `statusChange` 이벤트에서 `readyToPlay` 감지 → `SplashScreen.hideAsync()` (정적→영상 인계)
- `playToEnd` 이벤트 → `Animated` opacity 320ms 페이드아웃 → `onFinish()`
- 영상은 `muted`·비루프. 이벤트 누락 대비 **6초 안전 타이머** 포함
- `contentFit="cover"` 로 화면을 꽉 채움

---

## 커스터마이즈

| 하고 싶은 것 | 방법 |
|---|---|
| 영상 교체 | `assets/splash/splash-video.mp4` 파일 교체 (같은 경로) |
| 배경색 변경 | `app.json`의 `backgroundColor` + `VideoSplash.tsx`의 `SPLASH_BG` 를 함께 변경 |
| 페이드 속도 | `VideoSplash.tsx`의 `Animated.timing` `duration` |
| 안전 타이머 | `VideoSplash.tsx`의 `SAFETY_TIMEOUT` (영상 길이보다 길게) |

> 영상 스플래시는 네이티브 모듈이므로 **개발 빌드(`npm run ios` / `npm run android`)** 에서 확인하는 것을 권장한다.
