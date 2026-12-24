import outer1 from '../assets/images/outer1.png';
import outer2 from '../assets/images/outer2.png';
import outer3 from '../assets/images/outer3.png';
import outer4 from '../assets/images/outer4.png';
import outer5 from '../assets/images/outer5.png';
import outer6 from '../assets/images/outer6.png';

// 상품 데이터
// image: src/assets에서 import한 이미지
// price: 현재가(12월), priceHistory: 7월~12월 가격

export const items = [
  {
    id: 1,
    name: "후드 다운 패딩 세이지그레이",
    price: 249000,
    image: outer1,
    priceHistory: [329000, 349000, 312000, 338000, 289000, 249000],
    reviews: [
      { rating: 5, content: "실물 색이 은은하게 예쁘고, 블랙 지퍼가 포인트가 돼서 흑청 데님이랑 찰떡이에요." },
      { rating: 4, content: "V자 퀼팅이라 부해 보이지 않는데, 밝은 색이라 소매에 때가 잘 타요." },
      { rating: 5, content: "영하 8도에 니트 하나만 입어도 안 추웠고, 주머니가 깊어서 폰 넣고 다니기 든든해요." },
    ],
  },
  {
    id: 2,
    name: "후드 다운 패딩 올리브그린",
    price: 219000,
    image: outer2,
    priceHistory: [289000, 269000, 299000, 275000, 258000, 219000],
    reviews: [
      { rating: 5, content: "후드 안쪽 블랙 안감이랑 은색 토글이 고급스럽고, 슬랙스에도 잘 어울려요." },
      { rating: 4, content: "밑단 스트링으로 벌룬핏과 일자핏을 바꿀 수 있어서 좋은데, 소매가 살짝 길어요." },
      { rating: 5, content: "캠핑 가서 밤새 입었는데 등이 하나도 안 시렸고, 오염도 쉽게 닦여요." },
    ],
  },
  {
    id: 3,
    name: "곡선 퀼팅 경량 패딩 민트",
    price: 139000,
    image: outer3,
    priceHistory: [189000, 159000, 179000, 198000, 168000, 139000],
    reviews: [
      { rating: 5, content: "곡선 퀼팅 덕에 허리가 잘록해 보이고, 민트색이 얼굴을 환하게 해줘요." },
      { rating: 4, content: "깃털처럼 가벼워서 간절기에 딱인데, 한겨울에 단독으로 입기엔 좀 추워요." },
      { rating: 5, content: "여자친구 선물로 샀는데 화사하다고 엄청 좋아했어요." },
    ],
  },
  {
    id: 4,
    name: "립스탑 다운 패딩 코요테브라운",
    price: 359000,
    image: outer4,
    priceHistory: [459000, 489000, 445000, 472000, 418000, 359000],
    reviews: [
      { rating: 5, content: "립스탑 원단에 테이프 디테일까지 있어서 고프코어 감성이 제대로 나요." },
      { rating: 4, content: "래글런 소매라 어깨가 편하고 엄청 따뜻한데, 부피가 커서 들고 다니기는 불편해요." },
      { rating: 5, content: "오묘한 브라운 톤이라 어떤 하의든 잘 어울리고, 나뭇가지에 긁혀도 멀쩡했어요." },
    ],
  },
  {
    id: 5,
    name: "퍼 후드 MA-1 봄버 블랙",
    price: 189000,
    image: outer5,
    priceHistory: [239000, 219000, 254000, 232000, 245000, 189000],
    reviews: [
      { rating: 5, content: "풍성한 퍼 후드에 안쪽은 보아 안감이라 귀까지 따뜻해요." },
      { rating: 4, content: "크롭 기장이라 다리가 길어 보이는데, 처음엔 털이 조금 빠졌어요." },
      { rating: 5, content: "충전재가 들어 있어서 한겨울에도 충분하고, 블랙이라 데일리로 막 입기 좋아요." },
    ],
  },
  {
    id: 6,
    name: "플리스 안감 롱 파카 블랙",
    price: 298000,
    image: outer6,
    priceHistory: [398000, 412000, 376000, 405000, 352000, 298000],
    reviews: [
      { rating: 5, content: "지퍼를 열면 보이는 오렌지 안감이 킬포고, 스탠드 넥이라 목도리가 필요 없어요." },
      { rating: 4, content: "이중 여밈이라 바람은 완벽하게 막아주는데, 무게가 조금 있는 편이에요." },
      { rating: 5, content: "정장 위에 입어도 잘 어울리고, 눈 오는 날에도 물을 튕겨내서 젖지 않았어요." },
    ],
  },
];