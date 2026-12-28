export const groups =
  "새해 설날 봄 여름 가을 겨울 생일 어린이날 어버이날 추석 할로윈 크리스마스".split(
    " ",
  );
groups.push("장난");
const rows = [
  "자정의 불꽃🎆|황금빛 카운트다운🕰|새해 첫 해돋이🌅|샴페인 파티🍾|소원 등불🏮",
  "행운의 복주머니👛|한옥의 아침🏡|세뱃돈 봉투🧧|달빛 토끼🐇|민화 병풍🎨",
  "벚꽃 편지🌸|튤립 정원🌷|나비의 편지🦋|봄날의 피크닉🧺|비밀의 화원💐",
  "한여름의 해변🏝|바닷속 여행🐠|여름밤 축제🎇|수박 한 조각🍉|파도에 실린 편지🌊",
  "단풍 산책🍁|가을 도서관📚|캠핑의 밤⛺|코스모스 들판🌼|숲속 우체국🐿",
  "스노우 글로브🔮|첫눈 내린 밤❄|눈사람 친구⛄|오로라의 밤🌌|따뜻한 벽난로🔥",
  "생일 축하 극장🎂|소원을 비는 밤🧁|깜짝 선물🎁|풍선 여행🎈|생일 은하수🪐",
  "장난감 상자🤖|아기 공룡🦕|우주 탐험🚀|꿈의 놀이공원🎡|마법의 성🏰",
  "감사의 꽃다발💐|마음을 담은 봉투💌|사랑이 자라는 나무🌳|우리 집🏠|영원한 꽃🌹",
  "한가위 보름달🌕|달나라 토끼🐰|풍성한 한상🍱|고향 가는 길🚂|한가위 등불🏮",
  "유령의 저택🏚|호박 파티🎃|마법사의 주문🧙|꼬마 유령👻|한밤의 박쥐🦇",
  "눈 내리는 마을🏘|산타의 선물🎅|별빛 트리🎄|크리스마스 극장🎭|빨간 리본🎁",
];
rows.push(
  "도망가는 버튼🎈|우정 이용료💌|무한 로딩🕰|인생 역전 복권🎁|반박 불가 상장⭐",
);
const modes = [
  "53125",
  "14204",
  "00504",
  "40513",
  "00424",
  "45054",
  "30145",
  "11543",
  "02140",
  "50445",
  "31535",
  "01431",
  "00000",
];
const styles = [
  "sky disc paper pop globe",
  "paper photo mail globe ink",
  "garden paper sky photo mail",
  "paper sea sky pop mail",
  "ink mail photo garden paper",
  "globe photo paper sky disc",
  "paper globe pop photo sky",
  "game paper sky disc ink",
  "garden mail ink paper globe",
  "ink globe photo paper sky",
  "paper pop disc game sky",
  "globe sky popup paper mail",
  "chase bill buffer lotto award",
].map((row) => row.split(" "));
export const actions = {
  paper: "입체 카드 펼치기",
  popup: "입체 카드 펼치기",
  sky: "밤하늘 밝히기",
  disc: "음반 재생하기",
  ink: "병풍 펼치기",
  pop: "터뜨리기",
  globe: "유리구슬 흔들기",
  photo: "사진 인화하기",
  mail: "봉인 풀기",
  garden: "꽃 피우기",
  sea: "바다로 잠수하기",
  game: "게임 시작",
  chase: "잡아 봐!",
  bill: "영수증 뽑기",
  buffer: "다운로드 시작",
  lotto: "복권 긁기",
  award: "상장 수령하기",
};
export const cards = rows.flatMap((row, g) =>
  row.split("|").map((v, i) => {
    const chars = Array.from(v),
      icon = chars.pop()!;
    return {
      id: g * 5 + i,
      style: styles[g][i] as keyof typeof actions,
      name: chars.join(""),
      icon,
      group: groups[g],
      mode: Number(modes[g][i]),
      accent: Array.from(
        [
          "✨⭐",
          "🌸🍊",
          "🌿🌸",
          "🐚🌴",
          "🍂🍄",
          "❄⭐",
          "🎈🎉",
          "⭐🎈",
          "🌷💗",
          "🌾🍂",
          "🍬⭐",
          "❄⭐",
          "❄⭐",
        ][g],
      ),
    };
  }),
);

// label and phrases are only ever set from the database (see designs.ts).
export type Design = (typeof cards)[number] & {
  label?: string;
  phrases?: string[];
};
