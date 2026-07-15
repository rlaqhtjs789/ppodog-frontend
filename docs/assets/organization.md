# 에셋 구성 (`assets/`)

이미지·아이콘·영상 같은 정적 자원. 용도별 하위 폴더로 나눠 관리한다.
로고/아이콘 원본은 Claude Design 프로젝트에서 내보낸 것이다.

```
assets/
├─ branding/    앱 화면 안에서 쓰는 로고
├─ icons/       앱 아이콘(스토어/홈스크린) + 파비콘
└─ splash/      스플래시 영상 + 정적 스플래시 이미지
```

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

## icons/ — 앱 아이콘

| 파일 | 용도 | app.json 연결 |
|---|---|---|
| `ios-icon.png` | iOS 앱 아이콘 (풀블리드, OS가 라운드 마스킹) | `expo.icon` |
| `android-adaptive-foreground.png` | Android 어댑티브 아이콘 foreground 레이어 (세이프존 56%) | `android.adaptiveIcon.foregroundImage` |
| `favicon.png` | 웹 파비콘 (심볼 48px) | `web.favicon` |
| `android-round-preview.png` | Android 원형 마스크 **미리보기** (참고용, 빌드에 미사용) | — |

Android 어댑티브 아이콘 배경은 이미지가 아니라 단색 `#3DA35D` (`android.adaptiveIcon.backgroundColor`).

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
