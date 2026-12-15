![header](https://capsule-render.vercel.app/api?type=wave&color=auto&height=300&section=header&text=Dearly&fontSize=90)

# Dearly

로그인 없이 24시간 이내로 열람할 수 있는 입체 편지 서비스입니다. Next.js App Router, Supabase, CSS 3D, SVG, Web Audio를 사용합니다.

## 로컬 실행

Node.js 22 LTS 이상을 권장합니다. 새 체크아웃에서는 npm ci 후 .env.example을 .env.local로 복사합니다. 이 작업 공간에는 두 단계 모두 준비했습니다.

[Supabase API Keys](https://supabase.com/dashboard/project/hxtbolyrvodwhnosxkwl/settings/api-keys)에서 서버용 Secret key를 .env.local의 SUPABASE_SECRET_KEY에 넣습니다. 공개 키는 작동하지 않습니다. 비밀 키에 NEXT_PUBLIC_ 접두어를 붙이거나 Git에 커밋하지 마세요.

npm run dev 후 http://localhost:3000 을 엽니다. 갤러리와 미리보기에는 키가 필요하지 않습니다. 저장과 수신은 키가 필요합니다. 프로덕션 빌드는 npm run build로 진행합니다.

## 배포

1. GitHub insanezindol/ecard-for-friend에 소스를 푸시합니다.
2. Vercel에서 해당 저장소를 Import하고 Next.js 기본 설정을 유지합니다. npm 설치 과정에서 prepare-art.mjs가 로컬 WebP 리소스를 준비합니다. 설치 스크립트를 비활성화했다면 node prepare-art.mjs를 빌드 전에 실행합니다.
3. Vercel 프로젝트 환경 변수에 SUPABASE_URL과 SUPABASE_SECRET_KEY를 등록한 다음 배포합니다. 미리보기 환경에 운영 키를 제공하지 마세요.
4. 실제 공유 링크는 공개된 운영 도메인에서 생성합니다. localhost와 접근 제한된 Preview 링크는 다른 사람이 열 수 없습니다.

서울 프로젝트 hxtbolyrvodwhnosxkwl에는 supabase/migrations/202612150001_cards.sql을 이미 적용했습니다. 별도 환경에는 해당 SQL을 한 번 적용하세요.

## 최종 확인 항목

- 12개 분류에서 각각 5개씩 선택하고 모바일과 데스크톱에서 개봉, 다시 보기, 소리 끄기, 동작 줄이기 확인
- 한글, 이모지, 줄바꿈 포함 500자까지 저장하고 공백만 입력하거나 501자 입력 시 제한 확인
- 1회 카드 URL을 두 창에서 먼저 열고 버튼을 동시에 눌러 한 창에만 메시지가 도착하는지 확인
- 같은 페이지의 다시 보기는 차감하지 않고 새로고침 후 개봉은 다시 차감하는지 확인
- 1시간 카드 만료 후 재접속 차단과 10분 주기 삭제 확인
- 카카오톡 인앱 브라우저와 iOS Safari에서 공유, 오디오, 긴 편지 스크롤 확인

## 운영 메모

링크 소지자가 수신자입니다. 앱에서 본문은 평문으로 DB에 저장되며 공유 토큰과 열람 요청 ID는 해시만 저장합니다. 접근 로그에 링크가 포함될 수 있으므로 외부 분석 도구 사용 시 URL을 제거하세요. 만료는 재열람을 차단하며 이미 열린 페이지의 내용을 회수하지 않습니다. IP 해시당 시간당 30건의 생성 제한이 있습니다.

카드 ID는 app/catalog.ts의 순서로 정해지므로 발급된 카드가 있는 동안 순서를 변경하지 마세요. 새 카드를 추가할 때는 DB 제약과 API 허용 범위도 변경하세요. 일러스트는 Microsoft Fluent Emoji, LobeHub @lobehub/fluent-emoji-3d (MIT)에서 가져옵니다. 글꼴은 Noto Sans KR 및 Noto Serif KR (OFL)입니다.