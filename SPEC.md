# 천안 문화 웹사이트 — SPEC.md

## 1. Concept & Vision

**천안 문화遗址 지도** — 천연시区域内의 문화遗址, 축제, 공연, 전시 정보를 한눈에 볼 수 있는 웹 매거진.

"문화遗址巡検"처럼 편안하게 둘러보면서 놀랄 것들을 발견하는 느낌. 차분한 위트 + 알뜰한 정보성.صداقة自然と文化的な魅力が混ざった 느낌.

---

## 2. Design Language

### Aesthetic Direction
- **키워드:** 모던 코리안 민속 모드니즘 — 전통 무늬의 기하학적인 재해석, 붉은색 포인트
- **참조:** Guggenheim亚洲분관,국립민속박물관 웹사이트

### Color Palette
| Role | Color | Hex |
| ---- | ----- | --- |
| Primary | 짙은 적갈색 | `#8B4513` |
| Secondary | 밝은 황토 | `#D4A373` |
| Accent | 강렬한 적색 | `#C41E3A` |
| Background | 따뜻한 아이보리 | `#FAF7F2` |
| Text | 새까먼 갈색 | `#2C1810` |
| Muted | 차가운 회색 | `#9B8B7A` |

### Typography
- **Headings:** `Noto Serif KR` (serif, 전통 느낌)
- **Body:** `Noto Sans KR` (sans-serif, 읽기舒适性)
- **Accent:** `Gowun Batang` (손글씨체, 제목 장식용)

### Spatial System
- 8px baseline grid
- 섹션 간 padding: 80px (desktop), 48px (mobile)
- 카드 간 gap: 24px
- 최대 콘텐츠 폭: 1200px

### Motion Philosophy
- **Entrance:** opacity 0→1 + translateY(20px→0), 600ms ease-out, staggered 100ms
- **Hover:** scale(1.02), 200ms ease — 카드 살짝 떠오름
- **Page transitions:** 부드러운 scroll-snap

### Visual Assets
- **Icons:** Lucide Icons (CDN)
- **Images:** Supabase Storage + Unsplash 폴백
- **Decorative:**SVG 전통 문양 보더, 기하학적 패턴 배경

---

## 3. Layout & Structure

### Page Structure
```
┌─────────────────────────────────────┐
│ HEADER (sticky)                     │
│ 로고 | 언어토글 | 검색 | 메뉴버튼     │
├─────────────────────────────────────┤
│ HERO                                │
│ 풀스크린 비디오/패턴 + 제목 + 검색창  │
├─────────────────────────────────────┤
│ CATEGORY TABS                       │
│ [전시] [축제] [공원] [博物馆] [演出] │
├─────────────────────────────────────┤
│ CONTENT GRID                        │
│ 카드 그리드 (3열 desktop, 2열 tablet, │
│ 1열 mobile)                         │
├─────────────────────────────────────┤
│ MAP SECTION                         │
│ 카카오맵 —遗址ピンのインタラクティブ 맵│
├─────────────────────────────────────┤
│ FOOTER                              │
│ 저작권 |SNS링크 |Languages           │
└─────────────────────────────────────┘
```

### Responsive Strategy
- Desktop: 1200px↑ — 3열 그리드, 풀 사이드바
- Tablet: 768px~1199px — 2열, 헤더 압축
- Mobile: ~767px — 1열, 햄버거 메뉴, 스택드 카드

---

## 4. Features & Interactions

### Core Features

#### 4.1 文化遗址 카드列表
- 사진 + 제목 + 카테고리 + 위치 + 간단한 설명
- 클릭 → 상세 페이지 이동 (모달 or 라우팅)
- 필터: 카테고리별 탭
- 정렬: 최신순 / 가나다순 / 거리순

#### 4.2 文化遗址 상세 (모달)
- 큰 사진 (스와이프 가능)
- 상세 설명, 운영시간, 입장료,交通情報
- 지도嵌入式
- 공유 버튼 (카카오톡)

#### 4.3 インタラクティブ地図
- Kakao Map SDK嵌入式
-遗址 마커 클릭 → 정보 윈도우
- 현재 위치 버튼
- 마커 클러스터링 (여러遗址 뭉쳐있을 때)

#### 4.4 다국어 (i18n)
- 한국어 (default), 영어, 일본어, 중국어
- 언어 토글: 헤더의 플래그 버튼
- URL 파라미터 `?lang=ko|en|ja|zh` 유지
- 모든 UI 텍스트 번역 파일 로드

#### 4.5 검색
- 실시간 검색 (300ms debounce)
- 제목 + 설명에서 키워드 매칭
- 검색 결과 하이라이트
- 빈 결과 → 관련 추천遗址 표시

### Edge Cases
- **빈 상태:** "등록된遗址가 없어요" + 일러스트
- **로딩 중:** 스kelaton 카드 (animate-pulse)
- **에러:** "정보를 불러오지 못했어요" + 다시 시도 버튼
- **지도 에러:** 폴백 텍스트 리스트

---

## 5. Component Inventory

### Header
- 로고 (클릭 → 홈)
- 언어 토글 (드롭다운)
- 검색 아이콘 → 확장 검색창
- 모바일: 햄버거 → Drawer 메뉴

### 文化遗址 Card
- States: default, hover ( elevación), loading (skeleton), error (破了 이미지 폴백)
- 카테고리 배지 (좌측 상단)
- 사진 비율: 3:2
- 위치 정보 아이콘 + 텍스트

### Category Tabs
- States: active (underline + accent color), default, hover
- 스크롤 가능한 드롭다운 (모바일)

### Map Marker
- States: default (색상점), hover (확대), selected (다른 색상 + 라벨)
- 정보 윈도우: 카드 스냅샷

### Modal (상세 정보)
- 오버레이 (click → close)
- 닫기 버튼 (우측 상단)
- 스와이프 사진
- 가깝표/길찾기 버튼

### Footer
- 로고, 저작권 연도
- SNS 아이콘 (인스타,유튜브)
- 언어 토글

---

## 6. Technical Approach

### Stack
- **Frontend:** 순수 HTML5 + CSS3 + Vanilla JS (ES6+)
- **Backend:** Supabase (무료 티어)
- **Maps:** Kakao Maps API (무료 ~30만회/월)
- **Deploy:** GitHub Pages
- **CDN:** jsDelivr (외부 라이브러리)

### Supabase Schema

```sql
-- 文化遗址 테이블
CREATE TABLE venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name_ko TEXT NOT NULL,
  name_en TEXT,
  name_ja TEXT,
  name_zh TEXT,
  category TEXT NOT NULL CHECK (category IN ('exhibition','festival','park','museum','performance')),
  description_ko TEXT,
  description_en TEXT,
  description_ja TEXT,
  description_zh TEXT,
  address TEXT,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  image_url TEXT,
  operating_hours TEXT,
  admission_fee TEXT,
  phone TEXT,
  website TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RL(S ( Row Level Security) — 공개 읽기
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all reads" ON venues FOR SELECT USING (true);
```

### API Design

```
Supabase Client (CDN):
https://cdn.jsdelivr.net/npm/@supabase/supabase-js@latest/dist/umd/supabase.js

GET venues → supabase.from('venues').select('*')
GET venue by id → supabase.from('venues').select('*').eq('id', id)
GET venues by category → supabase.from('venues').select('*').eq('category', category)
```

### File Structure
```
cheonan-culture/
├── index.html
├── detail.html          (상세 정보 페이지)
├── css/
│   └── styles.css
├── js/
│   ├── app.js           (메인 앱)
│   ├── supabase.js      (Supabase 클라이언트)
│   ├── map.js           (카카오맵)
│   ├── i18n.js          (다국어)
│   └── utils.js         (유틸리티)
├── locale/
│   ├── ko.json
│   ├── en.json
│   ├── ja.json
│   └── zh.json
└── images/
    └── (placeholder)
```

### i18n Implementation
- `?lang=` 파라미터 → localStorage 저장 → fallback `ko`
- JSON 번역 파일을 동적으로 fetch
- `data-i18n="key"` 속성 요소에 자동 번역 적용

---

## 7. Dependencies (CDN)

```html
<!-- Supabase -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>

<!-- Kakao Map -->
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=YOUR_APP_KEY"></script>

<!-- Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@400;700&family=Gowun+Batang&display=swap" rel="stylesheet">

<!-- Lucide Icons -->
<script src="https://unpkg.com/lucide@latest"></script>
```

---

*Last updated: 2026-04-26*
