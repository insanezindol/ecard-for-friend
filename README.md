# Dearly

기념일과 계절에 맞는 입체 카드를 골라 짧은 편지를 보내는 서비스입니다. 가입 없이 카드를 만들고 링크를 공유할 수 있습니다.

## 주요 기능

- 13개 카테고리의 카드 65종과 개봉 미리보기
- 최대 500자 메시지, 보내는 사람과 받는 사람 이름, 개봉 음악 설정
- 최대 24시간 유효기간과 열람 횟수 제한
- 모바일 공유와 애니메이션 없이 편지를 읽는 기본 화면

## 개발 환경

Node.js 22 이상과 npm, Supabase 프로젝트가 필요합니다.

1. `npm ci`로 의존성을 설치합니다. 설치 중 카드 일러스트가 `public/art`에 준비됩니다.
2. 새 Supabase 프로젝트에 `supabase/migrations`의 SQL 파일을 파일명 순서대로 적용합니다.
3. `.env.example`을 `.env.local`로 복사하고 프로젝트 URL과 서버 전용 키를 입력합니다.
4. `npm run dev`를 실행하고 [로컬 페이지](http://localhost:3000)를 엽니다.

| 환경 변수 | 용도 |
| --- | --- |
| `SUPABASE_URL` | Supabase 프로젝트 URL |
| `SUPABASE_SECRET_KEY` | 서버에서만 사용하는 비밀 키 |

비밀 키에는 `NEXT_PUBLIC_` 접두어를 붙이지 마세요. 실제 키는 로컬 환경 파일이나 배포 플랫폼의 비밀 변수에만 저장하세요.

## 배포

Cloudflare Workers에서 GitHub 저장소를 연결하고 다음과 같이 설정합니다.

- Worker 이름은 `ecard-for-friend`, 운영 브랜치는 `master`, 루트는 저장소 최상위입니다.
- 빌드 명령은 `npm run build:cf`, 배포 명령은 `npm run deploy`입니다. OpenNext가 내부에서 Next.js 빌드를 실행합니다.
- Worker의 Settings → Variables and Secrets에서 `SUPABASE_URL`은 Text, `SUPABASE_SECRET_KEY`는 Secret으로 등록하고 배포합니다. 빌드에는 두 값이 필요하지 않습니다.
- 미리보기 배포에는 별도 개발용 Supabase 프로젝트를 사용하세요. 운영 주소에서 카드 생성과 열람을 모두 확인하세요.

## 카드 이름·순서·문구 관리

`public.designs` 테이블(카드 번호당 한 줄)을 Supabase 대시보드의 표 편집기에서 고치면 배포 없이 반영됩니다. 홈페이지를 새로 열 때 최신 목록을 조회합니다.

| 칸 | 뜻 |
| --- | --- |
| `name` | 카드 이름 |
| `sort` | 갤러리 순서. 작을수록 앞 |
| `hidden` | 갤러리에서 숨김. 이미 보낸 링크는 계속 열립니다 |
| `featured` | 첫 화면 대표 카드(최대 4장). 하나도 없으면 계절에 맞춰 자동으로 고릅니다 |
| `label` | 개봉 버튼 문구 |
| `phrases` | 랜덤으로 뽑히는 문구 목록(현재 인생 역전 복권만 사용) |

빈 칸이나 형식이 맞지 않는 값은 코드의 기본값(`app/catalog.ts`, `app/cards/`)으로 대신합니다. 아이콘, 기념일 분류, 카드 연출은 코드에서만 바꿀 수 있습니다.

## 카드 공개 범위

공유 링크를 가진 누구나 카드를 열 수 있습니다. 링크 접속만으로는 열람 횟수가 줄어들지 않습니다. 만료나 열람 제한은 이미 열린 편지와 저장된 사본에는 적용되지 않습니다. 카드 본문은 데이터베이스에 평문으로 저장되므로 민감한 정보를 담지 마세요.

## 리소스

- Microsoft Fluent Emoji 및 `@lobehub/fluent-emoji-3d` ([MIT](public/NOTICE.txt))
- Noto Sans KR, Noto Serif KR (OFL)
