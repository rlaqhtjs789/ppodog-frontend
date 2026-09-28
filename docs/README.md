# 뽀독 문서

뽀독 앱 저장소의 구조·규칙 문서. 카테고리별로 폴더를 나눠 관리한다.

```
docs/
├─ architecture/    프로젝트 구조 · 디렉토리 역할
├─ design-system/   디자인 토큰 · 컴포넌트
├─ features/        기능별 구현 문서 (스플래시 등)
└─ assets/          에셋 폴더 구성
```

## 카테고리

| 폴더 | 내용 |
|---|---|
| [architecture/](./architecture/) | [project-structure.md](./architecture/project-structure.md) — 디렉토리별 역할, "어디에 둘지" 기준 |
| [design-system/](./design-system/) | [개요](./design-system/README.md) · [토큰](./design-system/tokens.md) · [컴포넌트](./design-system/components.md) |
| [features/](./features/) | [splash-screen.md](./features/splash-screen.md) — 영상 스플래시 · [kakao-login.md](./features/kakao-login.md) — 카카오 로그인 |
| [assets/](./assets/) | [organization.md](./assets/organization.md) — 에셋 폴더 구성·용도 |

## 문서 추가 규칙

- 새 문서는 **알맞은 카테고리 폴더 안에** 넣는다. 맞는 폴더가 없으면 새 카테고리 폴더를 만든다.
- 기능 구현 설명은 `features/`, 구조/아키텍처 결정은 `architecture/`.
- 폴더에 문서가 여러 개가 되면 그 폴더에 `README.md`(인덱스)를 둔다.

> 프로젝트 소개·빌드·실행은 루트 [README.md](../README.md) 참고.
