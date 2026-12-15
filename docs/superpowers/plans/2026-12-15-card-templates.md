# 카드 템플릿 전면 개편 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 편지가 카드 안에서 나오고, 60장이 각자 전용 장면을 가지며, 열 때마다 랜덤 변주가 들어가는 카드로 교체한다.

**Architecture:** 카드 번호(0~64)를 열쇠로 하는 등록부(`app/cards/index.ts`)를 둔다. `Art`는 등록부에 있는 카드는 새 방식으로, 없는 카드는 지금 방식으로 그린다. 그래서 카드를 한 장씩 옮겨도 매 순간 배포할 수 있다. 새 카드는 "템플릿 껍데기(여는 방식 + 편지 자리)" 안에 "카드 전용 장면"을 넣는 구조이고, CSS Modules로 기존 전역 CSS와 격리한다.

**Tech Stack:** Next.js 16(App Router), React 19, TypeScript, CSS Modules, CSS 3D, SVG. 테스트는 Node 내장 `node --test`(Node 24가 `.ts`를 바로 실행). 새 의존성 없음.

**Spec:** `docs/superpowers/specs/2026-12-15-card-templates-design.md`. 실행하는 사람은 이 계획과 함께 읽는다.

## Global Constraints

- 새 npm 의존성을 추가하지 않는다.
- DB와 `supabase/`를 건드리지 않는다. 카드 번호는 0~64를 유지한다.
- `app/api/cards/route.ts`, `app/read/route.ts`, `app/card-server.ts`, `app/c/[token]/page.tsx`는 수정하지 않는다.
- 렌더 중에 `Math.random()`, `Date.now()`를 부르지 않는다. 랜덤은 `seed`에서만 나온다.
- 새 카드의 편지는 `aria-hidden` 아래에 두지 않는다. 장식 요소에만 개별로 `aria-hidden`을 붙인다.
- `prefers-reduced-motion: reduce`에서는 연출 없이 열린 최종 상태와 편지가 바로 보인다. `forms.css`가 이미 모든 animation과 transition을 끄므로, 각 껍데기는 애니메이션이 없을 때의 `active` 기본 CSS가 곧 열린 상태여야 한다.
- 카드는 갤러리와 첫 화면에서 `<button>` 안에 들어간다. `interactive`가 `false`면 버튼이나 포커스 가능한 요소를 그리지 않는다.
- 500자 편지가 폭 360px 화면에서 카드 안에서 끝까지 읽힌다.
- 같은 템플릿의 두 카드가 "색만 바꾼 것"으로 보이면 안 된다.
- 코드 작성 전에 `node_modules/next/dist/docs/`에서 해당 주제(CSS Modules, 클라이언트 컴포넌트)를 읽는다(AGENTS.md).
- `master`에서 직접 작업하지 않는다. 브랜치 `feat/card-templates`에서 작업한다.

## Review Focus

테스트가 잡지 못하지만 실제 사용자가 만날 가능성이 높은 것들이다. 각 항목은 아래 표시한 작업의 확인 단계에 들어 있다.

1. **띄어쓰기 없는 500자나 긴 URL** → 편지 자리 밖으로 삐져나오지 않고 줄바꿈된다. (Task 2)
2. **줄바꿈이 30개 넘는 편지** → 편지 자리 안에서 스크롤되고 "From."까지 닿는다. (Task 2)
3. **복권을 긁다가 화면이 같이 스크롤됨** → 긁는 동안 페이지는 움직이지 않고, 다 긁은 뒤에는 편지를 스크롤할 수 있다. (Task 6)
4. **휴대폰을 가로로 눕힘(높이 360px)** → 카드와 "다시 보기" 버튼이 둘 다 닿는다. (Task 3)
5. **"다시 보기"를 빠르게 연타** → 연출이 겹치거나 멈추지 않고 마지막 한 번만 재생된다. (Task 3)

---

## 파일 구조

| 파일 | 책임 |
|---|---|
| `app/rand.ts` (신규) | 씨앗 난수 |
| `app/letter.tsx` (신규) | 카드 안 편지 조각, 긴 글 처리 |
| `app/cards/index.ts` (신규) | 카드 번호 → 장면 등록부, `SceneProps` 타입 |
| `app/cards/shell/<템플릿>.tsx` + `.module.css` (신규, 15개) | 템플릿 껍데기: 여는 동작, 편지 자리, 모션 줄이기 |
| `app/cards/c<번호>.tsx` + `.module.css` (신규, 65개) | 카드 전용 장면과 안무 |
| `app/art.tsx` (수정) | 등록부에 있으면 새 장면, 없으면 기존 경로 |
| `app/viewer.tsx` (수정) | 씨앗 뽑기, 새 카드는 아래 편지 상자 생략 |
| `app/page.tsx` (수정) | 대표 카드와 작성 미리보기에 편지 전달 |
| `app/catalog.ts` (수정) | 이름, 아이콘, 템플릿 키를 배치표에 맞춤 |
| `app/forms.css`, `app/mobile.css` (수정) | 열린 카드의 크기 |
| `prepare-art.mjs` (수정) | `app/cards/`의 이모지도 `public/art`로 복사 |

---

## 1단계: 기반 + 시범 3장

### Task 1: 씨앗 난수

**Files:**
- Create: `app/rand.ts`, `app/rand.test.ts`
- Modify: `package.json` (`"test": "node --test \"app/**/*.test.ts\""` 추가), `tsconfig.json` (`exclude`에 `"**/*.test.ts"` 추가. 테스트가 `./rand.ts`처럼 확장자를 붙여 import하므로 `next build`의 타입 검사에서 뺀다)

**Interfaces:**
- Produces:
  - `rng(seed: number): () => number` — 0 이상 1 미만. mulberry32.
  - `pick<T>(r: () => number, list: readonly T[]): T`
  - `isRare(seed: number): boolean` — `seed % 12 === 0`

- [ ] **Step 1: 실패하는 테스트 작성** (`app/rand.test.ts`)

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { rng, pick, isRare } from "./rand.ts";

test("같은 씨앗은 같은 수열", () => {
  const a = rng(42), b = rng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
test("다른 씨앗은 다른 수열", () => {
  assert.notEqual(rng(1)(), rng(2)());
});
test("범위는 0 이상 1 미만", () => {
  const r = rng(7);
  for (let i = 0; i < 1000; i++) { const v = r(); assert.ok(v >= 0 && v < 1); }
});
test("pick은 목록 안에서 고른다", () => {
  const r = rng(3);
  for (let i = 0; i < 50; i++) assert.ok(["a", "b", "c"].includes(pick(r, ["a", "b", "c"])));
});
test("레어는 12번에 한 번", () => {
  assert.equal(Array.from({ length: 120 }, (_, i) => isRare(i)).filter(Boolean).length, 10);
});
```

- [ ] **Step 2: 실패 확인** — `npm test` → `Cannot find module './rand.ts'`
- [ ] **Step 3: `app/rand.ts` 구현**
- [ ] **Step 4: 통과 확인** — `npm test` → 5 pass
- [ ] **Step 5: 커밋** — `git add app/rand.ts app/rand.test.ts package.json && git commit -m "feat: add seeded random helper"`

### Task 2: 카드 안 편지 조각

**Files:**
- Create: `app/letter.tsx`, `app/letter-size.ts`, `app/letter.module.css`, `app/letter-size.test.ts`

**Interfaces:**
- Produces:
  - `type LetterText = { message: string; sender: string }`
  - `sizeOf(message: string): "short" | "mid" | "long"` (`app/letter-size.ts`. Node는 `.tsx`를 바로 실행하지 못하므로 테스트할 함수는 `.ts`에 둔다) — 글자 수(`Array.from` 기준) 80 이하 short, 250 이하 mid, 그 위 long
  - `Letter({ text, focusable, className }: { text: LetterText; focusable?: boolean; className?: string })`

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { sizeOf } from "./letter-size.ts";

test("경계값", () => {
  assert.equal(sizeOf("가".repeat(80)), "short");
  assert.equal(sizeOf("가".repeat(81)), "mid");
  assert.equal(sizeOf("가".repeat(250)), "mid");
  assert.equal(sizeOf("가".repeat(251)), "long");
});
test("이모지는 한 글자로 센다", () => {
  assert.equal(sizeOf("🎄".repeat(80)), "short");
});
```

- [ ] **Step 2: 실패 확인** — `npm test`
- [ ] **Step 3: `Letter` 구현.** 루트는 `<div data-size={sizeOf(...)}>`, 본문은 `<p>`, 보낸 사람이 있으면 `<strong>From. {sender}</strong>`. `focusable`이면 `tabIndex={0}`과 `role="document"`를 준다(키보드로 스크롤하기 위함). CSS: 부모 높이를 넘지 않게 `max-height: 100%; overflow-y: auto; overscroll-behavior: contain; white-space: pre-wrap; overflow-wrap: anywhere`. 글꼴은 `"Noto Serif KR"` 700. 글자 크기는 `data-size`별 3단계이고 폭 360px 화면의 long에서도 계산값이 14px 이상이어야 한다.
- [ ] **Step 4: 통과 확인** — `npm test` → 7 pass
- [ ] **Step 5: 커밋** — `git commit -m "feat: add in-card letter piece"`

Review Focus 1, 2는 Task 4에서 첫 카드가 생긴 뒤 화면으로 확인한다(그 작업의 확인 단계에 있다).

### Task 3: 계약 변경 (카드가 편지와 씨앗을 받는다)

등록부가 비어 있는 동안에는 화면이 지금과 똑같아야 한다. 이 작업의 합격 기준이다.

**Files:**
- Create: `app/cards/index.ts`
- Modify: `app/art.tsx`, `app/viewer.tsx`, `app/page.tsx`, `app/forms.css`, `app/mobile.css`, `prepare-art.mjs`

**Interfaces:**
- Consumes: `LetterText`(Task 2), `isRare`(Task 1)
- Produces:
  - ```ts
    export type SceneProps = {
      card: Design;
      active: boolean;        // 열렸는가
      letter?: LetterText;    // 없으면 표지만(썸네일)
      seed: number;
      rare: boolean;
      interactive: boolean;   // 받는 사람 화면과 개봉 미리보기에서만 true
    };
    export type Entry = { Scene: (p: SceneProps) => React.ReactNode; label: string };
    export const scenes: Record<number, Entry> = {};
    ```
  - `Art`의 props: `{ card; active?; letter?; seed?; interactive? }`. `seed` 기본값은 `card.id`. `rare`는 `interactive && isRare(seed)`로 정한다(썸네일과 대표 카드가 늘 금색이 되지 않게).
  - 새 카드의 루트 요소는 `data-card={card.id}`를 가진다(크기 CSS가 이것을 잡는다).

- [ ] **Step 1: `app/cards/index.ts` 작성** (위 타입과 빈 `scenes`)
- [ ] **Step 2: `Art` 분기.** `scenes[card.id]`가 있으면 `<Scene card active letter seed rare={interactive && isRare(seed)} interactive />`를 돌려준다. 이 경로에는 `aria-hidden`을 붙이지 않는다. 없으면 기존 코드 그대로.
- [ ] **Step 3: `Viewer` 수정.**
  - `seed` state 추가. `open()`에서 `run(...)` 직전에 `Math.floor(Math.random() * 2 ** 32)`로 새로 뽑는다(이벤트 핸들러 안이라 hydration과 무관).
  - `<Art>`에 `letter={count ? { message: data.message, sender: data.sender } : undefined}`, `seed`, `interactive`를 넘긴다.
  - 카드가 등록부에 있으면 `<Effects>`와 `<article>` 안의 `<p>`, `<strong>`을 그리지 않고 `<footer>`(다시 보기, 나도 카드 만들기)만 남긴다.
  - 버튼 문구: `scenes[c.id]?.label ?? openLabel[c.id] ?? actions[c.style]`.
  - "다시 보기"는 지금처럼 `.show`의 `key={count}`로 장면을 통째로 다시 올린다. 연타해도 마지막 한 번만 남는지 확인한다(Review Focus 5).
- [ ] **Step 4: `page.tsx` 수정.** 대표 카드에 `letter={{ message: "오늘도 고마워. 늘 네 편이야.", sender: "Dearly" }}`, 작성 화면 `aside`의 `Art`에 `letter={{ message: message || "여기에 편지가 나타나요.", sender }}`. 썸네일은 그대로(편지 없음).
- [ ] **Step 5: 열린 카드 크기 CSS.** 받는 사람 화면에서 새 카드가 열리면 카드가 화면 대부분을 차지한다.
  - `.viewer.opened .show:has([data-card])`: 폭 640px 이하에서 `aspect-ratio: 3 / 4`, 그 위에서 `aspect-ratio: 1.1`, 공통 `max-height: 70dvh`.
  - 높이 480px 이하(가로로 눕힌 휴대폰)에서는 `max-height: 100dvh`에서 제목과 버튼 높이를 뺀 값으로 줄이고, 페이지가 세로로 스크롤되어 버튼에 닿아야 한다(Review Focus 4).
  - 썸네일, 대표 카드, 작성 미리보기에서는 지금처럼 `aspect-ratio: 1.47`.
- [ ] **Step 6: `prepare-art.mjs`가 `app/catalog.ts`와 `app/cards/*.tsx`를 모두 훑도록 수정.** 그림 파일이 없는 글자(★ 같은 문자 기호)는 건너뛴다. 지금은 없으면 `copyFileSync`가 던져서 `postinstall`과 배포가 실패한다. `npm install` 없이 `node prepare-art.mjs`로 실행해 오류가 없는지 본다.
- [ ] **Step 7: 확인**
  - `npm run build` → 성공
  - `npm test` → 7 pass
  - `npm run dev`로 홈, 썸네일, 작성 화면, "개봉 미리보기"가 변경 전과 같은지 본다(등록부가 비어 있으므로).
- [ ] **Step 8: 커밋** — `git commit -m "feat: let cards receive the letter and a seed"`

### Task 4: 입체 카드 껍데기 + "별빛 트리"(57번)

**Files:**
- Create: `app/cards/shell/popup.tsx`, `app/cards/shell/popup.module.css`, `app/cards/c57.tsx`, `app/cards/c57.module.css`
- Modify: `app/cards/index.ts`(57 등록), `app/catalog.ts`(크리스마스 줄)

**Interfaces:**
- Consumes: `SceneProps`, `Letter`, `rng`, `pick`
- Produces: `Popup(p: SceneProps & { cover: React.ReactNode; children: React.ReactNode })`. `children`은 일어서는 장면, 편지는 껍데기가 아래쪽 안쪽 면에 넣는다. 이후 popup 카드 6장(7, 11, 27, 31, 36, 50번)이 이 껍데기를 쓴다.

- [ ] **Step 1: `catalog.ts`에서 57번만 바꾼다.** 57번을 별빛 트리🎄(`popup`)로 만들고, 그 자리에 있던 "눈 내리는 마을"은 55번으로 옮겨 Task 5에서 등록한다(55번은 지금도 `globe`라 그동안 옛 방식으로 정상 표시된다). 카드의 `style`은 그 카드를 등록하는 커밋에서만 바꾼다. 등록 안 된 카드에 새 키를 주면 옛 `Scene`에 해당 분기가 없어 빈 카드가 된다. `style`은 `worlds.css`의 `[data-style]` 페이지 배경과 `play()`의 음색도 정하므로, 새 키를 쓰는 카드는 자기 장면 안에서 배경을 책임진다. `actions`에 새 키 `popup: "입체 카드 펼치기"`를 추가하고, `style`로 색인하는 곳(`Effects`의 `mark`, `viewer.tsx`의 `play`)이 타입 오류 없이 지나가게 한다.
- [ ] **Step 2: `Popup` 껍데기.** 닫힘: 표지(`cover`)가 덮여 있다. 열림(`active`): 표지가 위쪽 경첩을 축으로 3D로 젖혀지고, 위쪽 절반에 `children`이 일어서며, 아래쪽 절반 안쪽 면에 `<Letter focusable={interactive}>`가 나타난다. `letter`가 없으면 표지만 그린다. 장식에는 `aria-hidden`. 모션 줄이기에서는 표지 없이 열린 상태. `rare`면 금박 테두리와 "✦ 레어" 표시.
- [ ] **Step 3: `c57` 장면.** 종이 트리가 층층이 일어서고 전구가 차례로 켜지며 꼭대기 별이 마지막에 빛난다. `seed`로 정하는 것 세 가지: 전구 색 조합(3가지 중 하나), 전구와 장식의 위치, 불 켜지는 순서(아래부터 / 위부터 / 무작위). `label: "트리에 불 켜기"`.
- [ ] **Step 4: 확인**
  - `npm run build`, `npm test` 통과
  - 작성 화면에서 57번을 골라 "개봉 미리보기": 편지가 카드 안쪽 면에 나오고 아래 편지 상자는 없다.
  - 폭 360px에서 한 줄 편지, 500자 편지, 띄어쓰기 없는 500자, 줄바꿈 40개 편지를 각각 넣어 본다. 넘치지 않고 "From."까지 스크롤된다(Review Focus 1, 2).
  - "다시 보기"를 5번 눌러 전구 배치와 색이 바뀌는지 본다. 콘솔에 hydration 경고가 없어야 한다.
  - OS의 모션 줄이기를 켜고 연다: 편지가 바로 보인다.
  - 스크린리더(또는 접근성 트리)에서 편지 본문이 읽힌다.
- [ ] **Step 5: 커밋** — `git commit -m "feat: add pop-up shell and the starlit tree card"`

### Task 5: 유리구슬 껍데기 + "눈 내리는 마을"(55번)

**Files:**
- Create: `app/cards/shell/globe.tsx`, `globe.module.css`, `app/cards/c55.tsx`, `c55.module.css`
- Modify: `app/cards/index.ts`, `app/catalog.ts`(55번을 눈 내리는 마을🏘, `globe`로)

**Interfaces:**
- Produces: `Globe(p: SceneProps & { children: React.ReactNode; particles: React.ReactNode })`. `children`은 구슬 안 세계, `particles`는 날리는 입자. 이후 globe 카드 6장(8, 14, 15, 25, 39, 47번)이 쓴다.

- [ ] **Step 1: `Globe` 껍데기.** 닫힘: 받침대 위의 유리구슬 안에 `children`이 작게 보인다. 열림: 구슬이 좌우로 흔들리고 `particles`가 휘날린 뒤, 구슬이 카드 영역 가득 커지고 입자가 가라앉으면서 구슬 안 가운데에 편지가 나타난다. 편지 뒤에는 읽기 쉽게 반투명 바탕을 깐다. 모션 줄이기와 `rare` 처리는 Task 4와 같은 규칙.
- [ ] **Step 2: `c55` 장면.** 눈 덮인 지붕의 집들과 가로등, 창문에 불이 하나씩 켜진다. `seed`로 정하는 것: 집의 수와 배치, 눈송이 위치와 크기, 불 켜지는 창문 순서. `label: "유리구슬 흔들기"`.
- [ ] **Step 3: 확인** — Task 4 Step 4의 항목 전부. 추가로 57번과 나란히 놓고 구성이 완전히 다른지 본다.
- [ ] **Step 4: 커밋** — `git commit -m "feat: add snow globe shell and the snowy village card"`

### Task 6: "인생 역전 복권"(63번)

**Files:**
- Create: `app/cards/shell/scratch.ts`, `app/cards/shell/scratch.test.ts`, `app/cards/c63.tsx`, `c63.module.css`
- Modify: `app/cards/index.ts`, `app/catalog.ts`(장난 줄의 63번 `style`은 `lotto` 유지)

**Interfaces:**
- Produces: `clearedRatio(alpha: Uint8ClampedArray): number` — RGBA 픽셀 배열에서 알파가 0인 픽셀의 비율(0~1).

- [ ] **Step 1: 실패하는 테스트**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { clearedRatio } from "./scratch.ts";

test("전부 덮여 있으면 0", () => {
  assert.equal(clearedRatio(new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255])), 0);
});
test("절반 긁으면 0.5", () => {
  assert.equal(clearedRatio(new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255])), 0.5);
});
test("빈 배열은 0", () => {
  assert.equal(clearedRatio(new Uint8ClampedArray([])), 0);
});
```

- [ ] **Step 2: 실패 확인 → 구현 → 통과 확인** (`npm test` → 10 pass)
- [ ] **Step 3: `c63` 장면.** 복권 종이 위에 은박(`<canvas>`)이 덮여 있고 그 아래에 "꽝 문구 + 편지"가 있다.
  - 열림 + `interactive`: 포인터로 문지르면 `destination-out`으로 은박이 지워진다. 긁는 동안 `touch-action: none`과 포인터 캡처로 페이지 스크롤을 막는다. `clearedRatio`가 0.5를 넘으면 은박을 통째로 걷고 캔버스를 DOM에서 뗀다. 그 뒤에는 편지를 스크롤할 수 있다(Review Focus 3).
  - 은박 아래에 "한 번에 긁기" 버튼을 둔다(키보드와 긁기 어려운 사람용).
  - `interactive`가 아니거나 모션 줄이기면 처음부터 긁힌 상태.
  - 편지는 은박이 덮여 있어도 DOM에 있다(스크린리더가 읽는다).
  - `seed`로 정하는 것: 꽝 문구(문구 풀 5개 이상, 지금 "한 번 더 꽝!"의 말투), 복권 번호, 은박 무늬. `rare`면 "진짜 당첨" 문구와 금박.
  - `label: "복권 긁기"`.
- [ ] **Step 4: 확인** — Task 4 Step 4의 항목 전부. 추가로 실제 터치 기기(또는 터치 에뮬레이션)에서 긁는 동안 페이지가 움직이지 않는지, 다 긁은 뒤 500자 편지가 스크롤되는지 본다.
- [ ] **Step 5: 커밋** — `git commit -m "feat: add the scratch lottery prank card"`

### Task 7: 확인 받기 (여기서 멈춘다)

- [ ] **Step 1:** 브랜치를 올려 미리보기 배포를 만든다(README의 배포 절차). 푸시는 사용자에게 확인받고 한다.
- [ ] **Step 2:** 사용자가 휴대폰에서 55, 57, 63번을 직접 열어 본다.
- [ ] **Step 3:** 받은 의견을 이 계획의 "카드 한 장 만드는 법"과 껍데기에 반영한 뒤 다음 단계로 간다. 의견이 계약(`SceneProps`)을 바꾸면 Task 3으로 돌아간다.

---

## 카드 한 장 만드는 법 (Task 8 이후 모든 카드에 적용)

1. `catalog.ts`에서 그 카드의 이름, 아이콘, `style`(템플릿 키)을 설계 문서의 배치표에 맞춘다. 지금 이름을 최대한 살린다.
2. 그 템플릿의 껍데기가 없으면 먼저 만든다. 껍데기는 설계 문서의 "여는 동작"과 "편지가 나오는 자리"를 그대로 구현하고, `Popup`과 같은 규칙을 따른다: `SceneProps`를 받고, `letter`가 없으면 표지만, `Letter`를 자기 자리에 넣고, 장식에 `aria-hidden`, 모션 줄이기에서 열린 상태, `rare` 표시.
3. `app/cards/c<번호>.tsx`에 전용 장면을 만든다. 장면은 카드 이름에서 출발한다. `seed`로 최소 세 가지를 정한다(위치·크기·지연, 색 변주 3가지 중 하나, 소품 조합이나 등장 순서).
4. `app/cards/index.ts`에 등록하고 `label`을 정한다.
5. 합격 확인:
   - `npm run build`, `npm test` 통과
   - 폭 360px에서 한 줄 편지와 500자 편지가 읽힌다
   - 모션 줄이기에서 편지가 바로 보인다
   - "다시 보기" 5번에 장면이 달라지고 콘솔 경고가 없다
   - 같은 템플릿의 기존 카드와 나란히 놓았을 때 색만 다른 카드로 보이지 않는다
6. 묶음(기념일) 단위로 커밋한다.

## 2단계 이후: 묶음별 작업

각 Task는 위 절차를 카드마다 반복한다. 괄호는 그 묶음에서 새로 만드는 껍데기다.

이 계획은 Task 7까지만 상세하다. Task 8 이후는 범위와 순서만 정해 두었고, 시범 3장의 확인 결과를 반영해 묶음을 시작할 때 껍데기별 인터페이스를 상세화한다.

### Task 8: 크리스마스 나머지 3장
56 gift, 58 vinyl, 59 stage. (새 껍데기: `gift`, `vinyl`, `stage`)

### Task 9: 새해 5장
0 sky, 1 vinyl, 2 polaroid, 3 gift, 4 scroll. (새 껍데기: `sky`, `polaroid`, `scroll`)

### Task 10: 겨울 5장
25 globe, 26 sky, 27 popup, 28 book, 29 envelope. (새 껍데기: `book`, `envelope`) 여기까지 오면 일반 껍데기 10종이 모두 있다.

### Task 11: 설날 5장
5 scroll, 6 envelope, 7 popup, 8 globe, 9 gift.

### Task 12: 장난 4장
60 chase, 61 bill, 62 buffer, 64 award. 장난 카드는 껍데기 없이 카드 파일 하나가 전부다.
- 60: 버튼이 두 번 도망가는 지금 동작(`viewer.tsx`의 `tries`)을 유지한다. 잡히면 버튼이 터지며 말풍선에 편지가 나온다.
- 61: 영수증이 위에서 아래로 출력되고 품목 아래 "비고" 칸에 편지. 품목 문구 풀 5개 이상.
- 62: 99%에서 멈춘 척하다 완료되고 "설치 완료" 창에 편지. 로딩 문구 풀 5개 이상.
- 64: 상장이 내려오고 도장이 찍히며 본문에 편지. 상 이름 풀 5개 이상.

### Task 13~20: 나머지 기념일 (달력 순서)

| Task | 기념일 | 번호와 템플릿 |
|---|---|---|
| 13 | 봄 | 10 envelope, 11 popup, 12 polaroid, 13 book, 14 globe |
| 14 | 어린이날 | 35 gift, 36 popup, 37 book, 38 stage, 39 globe |
| 15 | 어버이날 | 40 envelope, 41 scroll, 42 polaroid, 43 vinyl, 44 book |
| 16 | 여름 | 15 globe, 16 sky, 17 polaroid, 18 vinyl, 19 stage |
| 17 | 추석 | 45 scroll, 46 sky, 47 globe, 48 gift, 49 envelope |
| 18 | 가을 | 20 book, 21 envelope, 22 sky, 23 polaroid, 24 scroll |
| 19 | 할로윈 | 50 popup, 51 gift, 52 book, 53 stage, 54 sky |
| 20 | 생일 | 30 gift, 31 popup, 32 vinyl, 33 sky, 34 stage |

### Task 21: 정리

65장이 모두 등록부에 있을 때만 시작한다.

**Files:**
- Delete: `app/paper.tsx`, `app/scenery.tsx`, `app/worlds.css`, `app/pranks.css`
- Modify: `app/art.tsx`, `app/viewer.tsx`, `app/page.tsx`, `app/catalog.ts`, `app/layout.tsx`, `app/style.css`, `app/forms.css`, `app/mobile.css`, `README.md`

- [ ] **Step 1:** `scenes`를 길이 65의 배열 리터럴로 바꾸고 `satisfies readonly Entry[] & { length: 65 }`를 붙인다. 한 장이라도 빠지면 `npm run build`가 타입 오류로 실패한다.
- [ ] **Step 2:** `Art`에서 기존 경로(`Paper`, `Scene`, `Effects`, `palettes` 등)를 지우고 등록부만 쓴다.
- [ ] **Step 3:** `viewer.tsx`에서 `<article>`의 편지, `Effects`, `openLabel`을 지운다. `play()`의 선율 분기를 새 템플릿 키에 맞춘다.
- [ ] **Step 4:** `catalog.ts`에서 안 쓰는 `modes`, `accent`, 옛 `actions` 키를 지운다. `page.tsx`의 `style === "paper"` 정렬을 지운다.
- [ ] **Step 5:** `layout.tsx`에서 지운 CSS의 import를 빼고, `style.css`, `forms.css`, `mobile.css`에서 옛 선택자(`.art`, `.canvas`, `.design`, `.viewer article p` 등)를 지운다. 지우기 전에 각 선택자를 `app/`에서 검색해 쓰는 곳이 없는지 확인한다.
- [ ] **Step 6:** README의 카드 설명을 고친다.
- [ ] **Step 7: 확인** — `npm run build`, `npm test` 통과. 기념일마다 한 장씩, 장난 5장 전부를 열어 본다. JS를 끈 브라우저에서 `/c/<토큰>`의 "열기"가 `/read`로 편지를 보여주는지 본다.
- [ ] **Step 8: 커밋** — `git commit -m "refactor: remove the old card renderers"`
