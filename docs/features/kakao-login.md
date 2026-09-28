# 카카오 로그인 연결

`이미 계정이 있어요` → 카카오 인증 → `POST /auth/kakao` → `/auth/me` 확인 → `GET /dogs` 순서로 진행한다.
서버에 강아지가 있으면 홈으로, 없으면 등록 화면으로 이동한다. 첫 카카오 인증이면 백엔드가 계정을 자동 생성한다.

## 로컬 설정

1. `.env`에 `EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY`(카카오 디벨로퍼스의 **네이티브 앱 키**)를 설정한다. REST API 키나 백엔드의 `KAKAO_APP_ID`와는 다르다.
2. 카카오 디벨로퍼스에서 앱의 iOS 번들 ID 및 Android 패키지 이름을 `com.gtsngolf.ppodog`로 등록하고, Android 키 해시를 설정한다.
3. `.env`의 `EXPO_PUBLIC_API_URL`을 실행 기기에서 접근 가능한 백엔드 주소로 설정한다. iOS 시뮬레이터는 `localhost`를 쓸 수 있지만, Android 에뮬레이터와 실제 기기에서는 접근 가능한 호스트 주소가 필요하다.
4. 네이티브 설정이 추가됐으므로 개발 빌드를 다시 만든다. Expo Go에서는 카카오 네이티브 SDK를 실행할 수 없다.

뽀독 JWT는 `expo-secure-store`에 저장된다. 로그인된 상태의 강아지 CRUD는 서버를 사용하고, 게스트 강아지는 기존 로컬 저장소를 사용한다. 기존 게스트 산책 기록 이전은 Walk API 구현 단계에서 처리한다.
