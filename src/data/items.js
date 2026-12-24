// ---------------------------------------------------------
// [파일 설명] items.js
// 무엇   : 패딩 6벌의 이름, 종류, 할인 전 가격, 할인율, 가격, 사진, 6개월 가격, 리뷰 (6개월 가격과 리뷰는 지어낸 예시)
// 어디에 : 목록 카드, 상세 라벨, 가격 그래프, 리뷰의 내용
// 쓰는 법: 옷을 바꾸려면 이 배열의 값을 고쳐요. id 는 서로 달라야 해요
// 담당   : 이다빈 (팀 일정표 기준)
// ---------------------------------------------------------
// 목록에 쓰는 팀 사진
import outer1 from '../assets/images/outer1.png'
import outer2 from '../assets/images/outer2.png'
import outer3 from '../assets/images/outer3.png'
import outer4 from '../assets/images/outer4.png'
import outer5 from '../assets/images/outer5.png'
import outer6 from '../assets/images/outer6.png'
// 상세 화면에 쓰는 사진 (끈이 목에 닿게 크기와 자리를 맞춘 것)
import detail1 from '../assets/images/detail/outer1.png'
import detail2 from '../assets/images/detail/outer2.png'
import detail3 from '../assets/images/detail/outer3.png'
import detail4 from '../assets/images/detail/outer4.png'
import detail5 from '../assets/images/detail/outer5.png'
import detail6 from '../assets/images/detail/outer6.png'

// 패딩 6벌 데이터 (상품, 가격, 리뷰는 모두 예시)
// history: 7월~12월 월별 가격
// 그래프 아래에 쓸 달 이름. history 의 가격 6개와 순서가 같아요
export const MONTHS = ['7월', '8월', '9월', '10월', '11월', '12월']

// 메인 화면의 빠른 검색 버튼에 쓸 단어
export const QUICK_KEYWORDS = ['숏패딩', '롱패딩', '후드']

// 옷 목록. 팀 파일(ListPage.jsx)이 { items } 로 불러서 export 를 붙였어요. { } 하나가 옷 한 벌이에요
// id: 옷 번호(겹치면 안 돼요) / name: 이름 / type: 종류(검색에 써요)
// originalPrice: 할인 전 가격(원) / discount: 할인율(%) / price: 할인된 지금 가격(원)
// image: 목록 사진(파일 이름은 팀이 함께 쓰는 outer1 ~ outer6) / detailImage: 상세 화면 사진 / history: 7월부터 12월까지 가격 / reviews: 한 줄 리뷰
export const items = [
  {
    id: 1,
    name: '블랙 퍼 후드 MA-1 봄버 패딩',
    type: '봄버 패딩',
    originalPrice: 254000,
    discount: 26,
    price: 189000,
    image: outer1,
    detailImage: detail1,
    history: [239000, 219000, 254000, 232000, 245000, 189000],
reviews: [
  { rating: 5, content: '풍성한 퍼 후드에 안쪽은 보아 안감이라 귀까지 따뜻해요.' },
  { rating: 4, content: '크롭 기장이라 다리가 길어 보이는데, 처음엔 털이 조금 빠졌어요.' },
  { rating: 5, content: '충전재가 들어 있어서 한겨울에도 충분하고, 블랙이라 데일리로 막 입기 좋아요.', ad: true },
],
  },
  {
    id: 2,
    name: '코요테 브라운 립스탑 다운 패딩',
    type: '다운 패딩',
    originalPrice: 489000,
    discount: 27,
    price: 359000,
    image: outer2,
    detailImage: detail2,
    history: [459000, 489000, 445000, 472000, 418000, 359000],
reviews: [
  { rating: 5, content: '립스탑 원단에 테이프 디테일까지 있어서 고프코어 감성이 제대로 나요.' },
  { rating: 4, content: '래글런 소매라 어깨가 편하고 엄청 따뜻한데, 부피가 커서 들고 다니기는 불편해요.' },
  { rating: 5, content: '오묘한 브라운 톤이라 어떤 하의든 잘 어울리고, 나뭇가지에 긁혀도 멀쩡했어요.', ad: true },
],
  },
  {
    id: 3,
    name: '세이지 그레이 후드 다운 패딩',
    type: '다운 패딩',
    originalPrice: 349000,
    discount: 29,
    price: 249000,
    image: outer3,
    detailImage: detail3,
    history: [329000, 349000, 312000, 338000, 289000, 249000],
reviews: [
  { rating: 5, content: '실물 색이 은은하게 예쁘고, 블랙 지퍼가 포인트가 돼서 흑청 데님이랑 찰떡이에요.' },
  { rating: 4, content: 'V자 퀼팅이라 부해 보이지 않는데, 밝은 색이라 소매에 때가 잘 타요.' },
  { rating: 5, content: '영하 8도에 니트 하나만 입어도 안 추워요.', ad: true },
],
  },
  {
    id: 4,
    name: '올리브 그린 후드 다운 패딩',
    type: '후드 다운 패딩',
    originalPrice: 299000,
    discount: 27,
    price: 219000,
    image: outer4,
    detailImage: detail4,
    history: [289000, 269000, 299000, 275000, 258000, 219000],
reviews: [
  { rating: 5, content: '후드 안쪽 블랙 안감이랑 은색 토글이 고급스럽고, 슬랙스에도 잘 어울려요.' },
  { rating: 3, content: '밑단 스트링으로 벌룬핏과 일자핏을 바꿀 수 있어서 좋은데, 소매가 살짝 길어요.' },
  { rating: 4, content: '캠핑 가서 밤새 입었는데 등이 하나도 안 시렸고, 오염도 쉽게 닦여요.', ad: true },
],
  },
  {
    id: 5,
    name: '민트 곡선 퀼팅 경량 패딩',
    type: '경량 패딩',
    originalPrice: 198000,
    discount: 30,
    price: 139000,
    image: outer5,
    detailImage: detail5,
    history: [189000, 159000, 179000, 198000, 168000, 139000],
reviews: [
  { rating: 5, content: '곡선 퀼팅 덕에 허리가 잘록해 보이고, 민트색이 얼굴을 환하게 해줘요.', ad: true },
  { rating: 3, content: '깃털처럼 가벼워서 간절기에 딱인데, 한겨울에 단독으로 입기엔 좀 추워요.' },
  { rating: 5, content: '여자친구 선물로 샀는데 화사하다고 엄청 좋아했어요.' },
],
  },
  {
    id: 6,
    name: '블랙 롱 파카 (오렌지 플리스 안감)',
    type: '롱 파카',
    originalPrice: 412000,
    discount: 28,
    price: 298000,
    image: outer6,
    detailImage: detail6,
    history: [398000, 412000, 376000, 405000, 352000, 298000],
reviews: [
  { rating: 4, content: '지퍼를 열면 보이는 오렌지 안감이 킬포고, 스탠드 넥이라 목도리가 필요 없어요.' },
  { rating: 2, content: '이중 여밈이라 바람은 완벽하게 막아주는데, 무게가 조금 있는 편이에요.' },
  { rating: 3, content: '정장 위에 입어도 잘 어울리고, 눈 오는 날에도 물을 튕겨내서 젖지 않았어요.', ad: true },
],
  },

]
// 다른 파일에서 쓸 수 있게 내보내요
export default items
