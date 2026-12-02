# DESIGN.md

## 1. Design direction

**Quiet Minimal — Ultra Minimal Tech Journal**

AI 기술 소개, 직접 적용한 실험, 프론트엔드 프로젝트를 기록하는 개인 기술 블로그다. 서비스 홍보용 랜딩 페이지가 아니라 콘텐츠 중심의 개발자 웹사이트로 설계한다.

- 심플하지만 정교한 현대적 산세리프 타이포그래피.
- 무채색을 기본으로 하고 단일 포인트 컬러를 제한적으로 사용한다.
- 여백, 정렬, 글자 크기, 대비로 시각적 위계를 만든다.
- 작은 태그와 아이콘, 목적이 명확한 미세 인터랙션으로 완성도를 높인다.
- 블로그 자체의 장식보다 글, 코드, 기술 다이어그램, 실제 프로젝트 결과물이 돋보여야 한다.

## 2. Implementation rules for Codex

1. 구현 전에 기존 프로젝트의 프레임워크, 컴포넌트, 스타일 토큰, 라우팅 구조를 확인한다. 기존 구조를 존중하며 불필요한 라이브러리를 추가하지 않는다.
2. 아래 디자인 토큰을 공통 CSS 변수 또는 기존 테마 시스템으로 관리한다. 페이지마다 임의의 색상이나 간격을 만들지 않는다.
3. 공통 UI를 재사용한다. 단, 단순한 요소까지 과도하게 추상화하지 않는다.
4. 예시 콘텐츠는 개발용 데이터이며 실제 경력이나 프로젝트 실적으로 표시하지 않는다.
5. 명시되지 않은 디자인 선택은 장식 추가보다 단순화하는 쪽을 우선한다.
6. 정적 콘텐츠와 인터랙션이 필요한 영역을 분리한다. 현재 기술 스택에서 가능한 경우 정적/서버 렌더링을 우선하고 클라이언트 JS를 최소화한다.
7. 구현 후 모바일, 키보드 접근성, 빈 상태, 긴 제목, 태그가 많은 경우를 검증한다.

## 3. Visual tokens

기본 테마는 라이트 모드다. 라이트 모드의 맑은 낮하늘은 연한 하늘색과 따뜻한 반사광, 차분한 파란색 포인트를 사용한다. 다크 모드는 참고 이미지의 남색 배경과 가을빛을 사용한다.

```css
:root {
    color-scheme: light;
    --background: #fff8ef;
    --background-sky: #e8f1fc;
    --surface: #f8faff;
    --foreground: #302d49;
    --muted: #58516a;
    --border: rgb(48 45 73 / 18%);
    --surface-hover: #edf2fb;
    --accent: #375886;
    --accent-soft: #d5e4f8;
    --tag-bg: #e4ebf7;
    --tag-text: #58516a;
    --focus: #375886;
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-pill: 999px;
    --content-max: 1160px;
    --article-max: 740px;
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 24px;
    --space-6: 32px;
    --space-7: 48px;
    --space-8: 64px;
    --space-9: 96px;
    --transition-fast: 140ms;
    --transition-normal: 180ms;
    --ease-ui: cubic-bezier(0.2, 0, 0, 1);
}
[data-theme="dark"] {
    color-scheme: dark;
    --background: #302d49;
    --background-sky: #3a4169;
    --surface: #2b2741;
    --foreground: #fcf3e1;
    --muted: #e3d2e5;
    --border: rgb(208 184 209 / 25%);
    --surface-hover: #343c6c;
    --accent: #ffdc9d;
    --accent-soft: #343c6c;
    --tag-bg: #2b2741;
    --tag-text: #d0b8d1;
    --focus: #f17b5b;
    --theme-toggle-border: #9492c9;
}
```

- 라이트 모드를 기본으로 표시한다. 다크 모드는 헤더에서 선택하며, 같은 브라우저에 마지막 선택을 저장한다.
- 라이트 모드에는 오른쪽의 따뜻한 반사광과 옅은 픽셀 빛을 사용한다. 다크 모드에는 오른쪽의 단풍빛과 정적인 픽셀 불빛을 사용한다.
- Accent는 현재 메뉴, 선택된 필터, 링크, focus 표시 등에만 사용한다. 화면 전체에서 시각적 비중은 약 5% 이하를 목표로 한다(엄격한 픽셀 계산 기준은 아님).
- 카테고리마다 다른 색을 부여하지 않는다. 기본 태그는 모두 중성색으로 통일한다.
- 일반 본문과 보조 텍스트의 대비는 WCAG AA(일반 텍스트 4.5:1 이상)를 목표로 실제 조합을 검증한다.
- 테마 배경과 플로팅 썸네일에 정의된 효과에 한해 그라데이션과 그림자를 사용한다.

## 4. Typography

| 역할               | 크기 / 줄 높이            | 굵기    |
| ------------------ | ------------------------- | ------- |
| 브랜드             | 18px / 1.3                | 600     |
| 홈 소개 제목       | 32px / 1.35 (모바일 26px) | 650–700 |
| 페이지 제목        | 30px / 1.4                | 650–700 |
| 섹션 제목          | 22px / 1.4                | 600     |
| 글 목록 제목       | 17px / 1.5                | 600     |
| 목록 설명          | 14px / 1.65               | 400     |
| 글 본문            | 17px / 1.8 (모바일 16px)  | 400     |
| 날짜 / 태그 / 메타 | 12–13px / 1.5             | 400–500 |
| 코드               | 13–14px / 1.65            | 400     |

- UI 및 본문: Geist, Pretendard, system-ui, sans-serif. 한글은 Pretendard를 사용한다. 기존 프로젝트에 이미 적절한 폰트가 있다면 유지한다.
- 코드: JetBrains Mono 또는 기존 monospace 폰트.
- 제목 자간은 -0.02em 내외, 일반 본문은 기본 자간 유지.
- 과도한 영문 대문자 라벨, 명조체, 60px 이상의 거대 헤드라인 금지.
- 폰트 로딩은 기존 프로젝트 방식에 맞추고 fallback을 제공한다.

## 5. Layout and responsiveness

- 데스크톱: 중앙 정렬, 콘텐츠 최대 너비 1160px, 좌우 패딩 32px.
- 태블릿(768–1023px): 좌우 패딩 24px, 필요 시 목록 메타 정보를 줄바꿈한다.
- 모바일(767px 이하): 좌우 패딩 20px, 단일 열. 메뉴는 간결한 모바일 메뉴 또는 줄바꿈으로 제공한다.
- 글 상세: 본문 최대 너비 740px, 본문과 목차는 넓은 화면에서만 분리한다.
- 주요 섹션 간격 64px, 모바일 40–48px. 목록 행 내부 세로 패딩 16–20px.
- 페이지 전체를 카드나 테두리로 감싸지 않는다. 구분선은 콘텐츠 구분에 필요한 경우만 사용한다.
- 320px 너비에서도 페이지 전체의 가로 스크롤이 생기지 않도록 한다. 긴 코드 블록만 내부 스크롤을 허용한다.

## 6. Information architecture

라우팅은 예시이며 기존 라우터와 콘텐츠 모델에 맞춰 조정한다.

| Route              | Purpose                                                    |
| ------------------ | ---------------------------------------------------------- |
| `/`                | 홈: 소개, 최근 글, 대표 프로젝트                           |
| `/articles`        | 기술 소개, 분석, 실험 글 목록 및 필터                      |
| `/articles/[slug]` | 글 상세                                                    |
| `/experiments`     | 직접 구현한 실험 글 모음(Articles의 필터 뷰로 재사용 가능) |
| `/projects`        | 프론트엔드 및 AI 프로젝트 목록                             |
| `/projects/[slug]` | 프로젝트 상세 / case study                                 |
| `/about`           | 개발자 소개, 경력, 연락처, GitHub                          |

카테고리와 태그를 구분한다. 카테고리는 글의 주요 성격(AI, Frontend, Experiment, Note 등), 태그는 RAG, Tool Calling, React, Next.js 등 구체 기술을 나타낸다. 실제 콘텐츠 모델에 맞게 확정한다.

## 7. Home page

```text
 / devlog                         Articles  Experiments  Projects  About  [GitHub] [RSS]

 AI와 프론트엔드로 실험하고, 만드는 것들에 대한 기록.
 새로운 기술을 써보고 실제로 적용하며 배운 것들을 정리합니다.

 [All] [AI] [Frontend] [Experiment] [Note]

 최근 글                                                         전체 보기 →
 [AI] [Experiment]    Tool Calling을 활용한 AI Agent 구현기           12.02
                      구현 과정과 기술적 선택에 대한 기록
 --------------------------------------------------------------------------
 [Frontend]           LLM 스트리밍 응답 UI 설계                       11.28
                      상태 관리와 사용자 경험 개선 과정
 --------------------------------------------------------------------------

 Projects                                                        전체 보기 →
 [preview/icon]  Project name ↗          [preview/icon]  Project name ↗
                 짧은 설명                               짧은 설명
                 [React] [AI SDK]                        [Next.js]

 --------------------------------------------------------------------------
 © devlog                                             GitHub  RSS  Email
```

- Header: 텍스트 워드마크와 간결한 메뉴. 현재 메뉴는 작은 밑줄 또는 foreground 강조. 아이콘은 GitHub, RSS 등 실제 기능이 있는 것만 사용한다.
- Intro: 제목 1–2줄, 설명 1–2줄. 거대한 Hero, CTA 버튼 묶음, 스톡 이미지 금지.
- Filters: 작은 pill 형태. 선택된 필터만 accent-soft 배경과 accent 글자색을 사용한다. 홈 필터는 최근 글 섹션에만 적용하고 프로젝트에는 영향을 주지 않는다.
- Recent articles: 기본 4–6개. 데스크톱은 태그/콘텐츠/날짜 3열, 제목과 설명이 가장 넓은 열을 차지한다. 모바일에서는 제목과 설명을 우선하고 태그와 날짜를 보조 행으로 배치한다.
- Projects: 대표 2개 내외, 데스크톱 2열, 모바일 1열. 실제 스크린샷 또는 단색 아이콘을 사용한다. 실제 데이터가 없다면 개발용 placeholder를 명확히 표시한다.
- Footer: 짧은 저작권 문구와 실제 연결된 링크만 표시한다.

## 8. Other pages

### Articles

- 페이지 제목, 짧은 설명, 검색(필요 시), 카테고리 필터, 글 목록 순서.
- 글 목록은 썸네일 없이도 완성된 디자인이어야 한다.
- 검색 및 필터는 가능하면 URL query와 동기화하여 공유/뒤로 가기를 지원한다.
- 긴 글 제목은 자연스럽게 줄바꿈하고 날짜와 겹치지 않게 한다.
- 콘텐츠가 많아지면 페이지네이션 또는 더 보기 방식을 사용한다. 무한 스크롤은 기본으로 채택하지 않는다.

### Article detail

- 목록으로 돌아가기 → 카테고리 → 제목 → 날짜/읽기 시간 → 본문 순서.
- H2/H3, 인라인 코드, 코드 블록, 표, 인용문, 이미지, 기술 다이어그램을 일관되게 스타일링한다.
- 코드 복사는 작은 아이콘 버튼과 복사 완료 피드백을 제공한다.
- 긴 글에만 목차를 제공하며 현재 읽는 섹션을 표시할 수 있다. 모바일 목차는 접이식으로 처리한다.
- 출처 링크, 참고 자료, 수정일을 필요한 경우 표시한다. 실제 근거 없는 실험 결과를 자동으로 채우지 않는다.
- 글이 이미지 없이 자동 발행돼도 정상적으로 표시되어야 한다.

### Projects

- 프로젝트 제목, 한 줄 설명, 사용 기술 태그, 실제 프리뷰, GitHub/Demo 링크.
- 상세에는 문제 정의, 구현 과정, 기술 선택 이유, 어려웠던 점, 결과를 포함한다(데이터가 제공된 경우).
- 프로젝트는 글과 달리 시각적 결과물이 중요하므로 실제 스크린샷을 활용한다. 없는 이미지를 장식용 AI 이미지로 대체하지 않는다.

### About

- 짧은 소개, 경력, 기술 스택, 관심 분야, 연락처를 텍스트 중심으로 표현한다.
- 불필요한 스킬 퍼센트 바, 애니메이션 타임라인, 검증되지 않은 수치 금지.

## 9. Components and interactions

| Component        | Default                           | Interaction                                                             |
| ---------------- | --------------------------------- | ----------------------------------------------------------------------- |
| Header / NavLink | 텍스트 중심                       | hover 색/밑줄, active 상태, aria-current                                |
| FilterChip       | 중성색 pill, 12–13px              | hover 배경 변화, selected accent, aria-pressed                          |
| Tag              | 작은 중성색 라벨                  | 필터나 링크인 경우만 hover 및 클릭 제공                                 |
| ArticleRow       | 제목·요약·태그·날짜               | hover 시 옅은 배경과 제목 강조, 화살표 1–2px 이동, 선택적 플로팅 썸네일 |
| ProjectItem      | 이미지/아이콘·제목·설명·기술 태그 | hover 시 border 또는 링크 강조, 큰 이동 없음                            |
| IconButton       | 16–18px 선형 아이콘               | hover 배경, focus ring, 접근 가능한 이름                                |
| TextLink         | 텍스트/작은 화살표                | 밑줄 또는 색 변화                                                       |
| CodeBlock        | 중성 배경, monospace              | 복사 버튼, 성공/실패 피드백                                             |
| TableOfContents  | 작은 텍스트 목록                  | 현재 섹션 강조, 앵커 이동                                               |

아이콘은 기존 아이콘 시스템을 우선 사용하고, 없다면 Lucide 등 하나의 선형 아이콘 세트를 채택한다. 장식용 아이콘은 aria-hidden 처리한다. 태그의 시각적 높이는 24–28px 정도로 하되 상호작용 영역은 최소 24px, 모바일에서는 가능하면 44px 이상 확보한다.

```css
.article-row {
    border-radius: var(--radius-md);
    transition: background-color var(--transition-fast) var(--ease-ui);
}
.article-row:has(:focus-visible),
.article-row:focus-visible {
    background-color: var(--surface-hover);
}
.article-row .row-arrow {
    opacity: 0.7;
    transition:
        transform var(--transition-fast) var(--ease-ui),
        opacity var(--transition-fast) var(--ease-ui);
}
.article-row:has(:focus-visible) .row-arrow,
.article-row:focus-visible .row-arrow {
    transform: translate(2px, -1px);
    opacity: 1;
}
@media (hover: hover) and (pointer: fine) {
    .article-row:hover {
        background-color: var(--surface-hover);
    }
    .article-row:hover .row-arrow {
        transform: translate(2px, -1px);
        opacity: 1;
    }
}
@media (hover: none), (pointer: coarse) {
    .article-row:active {
        background-color: var(--surface-hover);
    }
}
:where(a, button, input):focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation: none !important;
        transition: none !important;
        scroll-behavior: auto !important;
    }
    .article-row .row-arrow {
        transform: none !important;
    }
}
```

- 실제 링크 이동은 링크 요소, 상태 변경은 버튼 요소를 사용한다. 행 전체를 링크로 구현하는 경우 내부에 다른 링크/버튼을 중첩하지 않는다.
- hover로만 중요한 정보나 기능을 제공하지 않는다. 터치 및 키보드에서도 동일 기능에 접근 가능해야 한다.
- 상태 변화만 애니메이션화한다. 120–180ms 정도의 짧은 전환을 기본으로 하고 `transition: all`은 사용하지 않는다.
- 이미지 시안의 hover 상태는 구현 가이드이며 실제 동작은 코드로 구현한다.

### Input-aware interactions — Desktop / Mobile

- 화면 너비는 레이아웃에만 사용하고, 호버 활성화는 입력 장치 특성으로 판단한다. 모든 컴포넌트의 장식용 `:hover` 스타일은 `@media (hover: hover) and (pointer: fine)` 내부에 정의한다.
- 데스크톱에서는 링크 강조, 배경 변화, 작은 화살표 이동, 플로팅 썸네일 등 기존의 절제된 인터랙션을 유지한다.
- 터치 환경에서는 호버 효과와 플로팅 썸네일을 비활성화한다. 게시글은 첫 탭으로 바로 이동하며, 미리보기용 첫 탭이나 길게 누르기를 강제하지 않는다. 텍스트 중심 목록을 유지한다.
- 터치 피드백은 필요한 요소에만 `:active`로 짧은 배경색 또는 불투명도 변화를 제공한다. 과도한 확대·축소와 레이아웃 이동은 피한다. 선택 상태와 현재 페이지 표시는 입력 장치와 무관하게 유지한다.
- 링크, 복사 버튼, 필터 등 핵심 기능은 호버 없이도 발견하고 사용할 수 있어야 한다. 필요한 툴팁은 터치와 키보드로도 열고 닫을 수 있게 한다.
- 키보드 `:focus-visible`은 포인터 미디어 쿼리 밖에서 유지한다. 썸네일 같은 보조 미리보기는 공간이 충분한 호버 가능 환경에서 키보드 포커스로도 제공한다. 터치 대상은 가능하면 44×44px 이상 확보한다.
- 태블릿 및 하이브리드 기기에서도 입력 장치 특성을 기준으로 처리한다. 별도의 모바일 판별 JS나 애니메이션 라이브러리를 추가하지 않는다. `prefers-reduced-motion`에서는 불필요한 움직임을 제거한다.
- 검증: 마우스 진입·이탈, 터치 후 sticky hover 방지, 첫 탭 링크 이동, 키보드 포커스, 터치 대상 크기, 하이브리드 입력, reduced-motion을 확인한다.

### ArticleRow — Floating thumbnail

- 홈의 최근 글과 Articles 목록에 적용한다. 기본 상태에서는 썸네일을 숨기고 기존 텍스트 중심 목록을 유지한다.
- 마우스가 글 행에 진입하면 해당 글 오른쪽에 플로팅 썸네일을 표시하고, 벗어나면 숨긴다. 행 기준으로 위치를 고정하며 커서를 추적하지 않는다.
- 썸네일은 레이아웃 공간을 차지하지 않도록 absolute 배치하고, 제목·날짜·링크를 가리지 않도록 위치를 조정한다. 공간이 부족하면 표시하지 않는다.
- 16:10 비율, 너비 200–260px을 권장한다. opacity 0→1, scale 0.96→1, 약간의 이동과 -2~3도 회전을 조합해 200–250ms 동안 부드럽게 등장시킨다. 기존 테마 토큰과 작은 모서리, 절제된 그림자를 사용한다.
- 기존 선택 필드 `cover`를 재사용한다. 글의 기술 다이어그램, 코드 예시, 실제 실행 화면 등 내용과 관련된 이미지만 사용하며, 이미지가 없거나 로딩에 실패하면 기존 목록만 표시한다. 자동 생성 썸네일은 필수가 아니다.
- CSS Transition을 우선하고 별도 애니메이션 라이브러리를 추가하지 않는다. 이미지는 적절한 크기로 최적화하고 목록 전체의 이미지 선로딩은 피한다.
- `(hover: hover) and (pointer: fine)` 환경에서만 활성화한다. 키보드 focus-visible에도 동일한 미리보기를 제공하되 포커스 표시와 링크 동작을 유지한다. 터치 환경에서는 첫 탭으로 글에 진입하며, reduced-motion에서는 움직임 없이 표시한다. 썸네일은 보조 정보로만 사용하고 pointer-events: none을 적용한다.
- 구현 후 목록의 레이아웃 이동, 제목 가림, 화면 경계 넘침, 이미지 없는 글, 라이트/다크 테마를 확인한다.

## 10. Anti-patterns — DO NOT

- AI SaaS 랜딩 페이지처럼 거대한 Hero, 과장된 마케팅 문구, CTA 묶음을 넣지 않는다.
- 테마에 정의한 배경 효과 외에는 네온, 글로우, 유리 질감, 과도한 그림자를 사용하지 않는다.
- 모든 섹션과 글을 큰 둥근 카드로 감싸지 않는다.
- 카테고리별 무지개색 태그, 과도한 배지, 의미 없는 sparkles 아이콘을 사용하지 않는다.
- 스크롤 등장 효과, 패럴랙스, 타이핑 애니메이션, 커서 추적, 과도한 hover 확대를 사용하지 않는다.
- 커피, 식물, 노트북 등 의미 없는 스톡 이미지나 매 글마다 AI 생성 썸네일을 요구하지 않는다.
- 블로그 콘텐츠보다 UI 장식이 먼저 보이게 만들지 않는다.

## 11. Content automation and quality

- 글 데이터에는 최소 title, slug, description, publishedAt, category, tags, body를 포함한다. updatedAt, cover, readingTime은 선택 필드로 둔다(기존 스키마 우선).
- cover가 없을 때 깨진 이미지나 빈 이미지 프레임을 렌더링하지 않는다.
- 날짜는 사이트 전체에서 일관된 포맷을 사용한다. 예: YYYY. MM. DD.
- Markdown/MDX 렌더링은 기존 파이프라인을 활용한다. 외부 생성 콘텐츠의 HTML 및 실행 가능한 MDX는 신뢰 경계에 맞춰 검증하고, 임의 코드 실행을 허용하지 않는다.
- 자동 발행 시 메타데이터 검증, 중복 slug 검사, 링크/이미지 검사, 빌드 실패 처리를 권장한다. 디자인 구현 범위에 자동화 백엔드 구축을 자동으로 포함하지 않는다.
- 글 상세에 고유 title, description, canonical URL, Open Graph 메타데이터를 제공한다. 실제 공개 URL이 확정된 뒤 설정한다. RSS 및 sitemap은 지원 시 실제 경로로 연결한다.

## 12. Acceptance checklist

- [ ] 첫 화면이 AI 랜딩 페이지가 아니라 개인 기술 블로그처럼 보인다.
- [ ] 무채색 기반이며 포인트 컬러는 기능적 강조에만 사용된다.
- [ ] 세리프 폰트, 거대한 Hero, 장식용 썸네일이 없다.
- [ ] 제목, 요약, 날짜, 태그의 시각적 위계가 명확하다.
- [ ] 홈과 글 목록은 이미지 없이도 완성도 높게 표시된다.
- [ ] 호버는 정밀 포인터의 호버 가능 환경에만 적용되며 터치에서는 sticky hover 없이 첫 탭 이동과 짧은 피드백이 동작한다. 키보드 포커스와 선택 상태는 유지된다.
- [ ] 플로팅 썸네일은 호버/키보드 포커스에서만 표시되고 목록 이동이나 제목 가림이 없으며, 터치 및 이미지 없는 글에서도 정상 탐색된다.
- [ ] 프로젝트 영역은 글 목록보다 작은 비중으로 자연스럽게 배치된다.
- [ ] 태그·링크·아이콘의 인터랙션이 과하지 않고 일관된다.
- [ ] 필터, 링크, 검색(구현한 경우), 코드 복사 등 UI가 실제로 동작한다.
- [ ] 320px, 390px, 768px, 1024px, 1440px에서 레이아웃을 확인했다.
- [ ] 긴 한글 제목, 여러 태그, 빈 목록, 이미지 없는 글을 검증했다.
- [ ] 키보드 탐색, focus-visible, reduced-motion, 텍스트 대비를 확인했다.
- [ ] 디자인 토큰과 컴포넌트가 기존 코드 구조에 맞게 재사용된다.
- [ ] 기존 lint/typecheck/build 명령을 실행하고 결과와 미해결 사항을 보고한다.

## 13. Implementation priority

1. 기존 프로젝트 파악 및 디자인 토큰 정의.
2. 공통 레이아웃, Header, Footer, Typography 구현.
3. 홈, ArticleRow, FilterChip, ProjectItem 구현.
4. 글 목록과 상세, 프로젝트 페이지 구현.
5. 실제 데이터 연결 및 필요한 인터랙션 구현.
6. 반응형, 접근성, 콘텐츠 예외 상황 검증.

기술 스택 및 구현 범위가 아직 확정되지 않았다면 현재 요청에 필요한 페이지부터 진행하고 별도의 프레임워크 마이그레이션이나 기능 확장을 임의로 수행하지 않는다.

## 14. Interactive Content — Future scope

Josh W. Comeau의 기술 블로그에서 영감을 받아, 독자가 기술 개념을 직접 조작하고 이해할 수 있는 인터랙티브 콘텐츠를 지향한다. 기존 Ultra Minimal 디자인 및 컬러 시스템을 유지한다.

- 장식보다 기술적 이해를 돕는 인터랙션을 우선한다. 사용자의 조작에 따라 입력, 실행 상태, 결과의 관계가 명확하게 드러나야 한다.
- 슬라이더, 토글, 버튼, 간결한 SVG 다이어그램 등 필요한 최소 UI만 사용한다. 기존 디자인 토큰을 재사용하고 자동 재생, 과도한 움직임 및 불필요한 컬러를 피한다.
- 모바일, 키보드 조작, focus-visible, 접근 가능한 레이블 및 prefers-reduced-motion을 고려한다. 중요한 설명은 인터랙션 없이도 읽을 수 있어야 한다.
- 예시: RAG 검색 문서 수, Tool Calling 실행 흐름, Streaming 비교, Temperature 및 Top-P, 프론트엔드 렌더링과 상태 관리.
- 모의 데이터와 실제 API 실행을 명확히 구분한다. 가상 점수나 응답을 실측 결과처럼 표시하지 않는다.
- AI가 생성한 일반 글은 기존 Markdown 방식을 유지한다. 실행 가능한 컴포넌트는 신뢰할 수 있는 코드로 별도 작성하고 검토한다.

**구현 범위:** 향후 콘텐츠 작성 시 참고할 디자인 지침이며 MVP 구현 대상이 아니다. 실제 글에서 필요성이 생기고 사용자가 요청할 때만 개별 컴포넌트를 구현한다. MDX, 애니메이션 라이브러리, API 연동, 공통 Playground 프레임워크 등은 지금 도입하지 않으며 그 시점에 필요성을 판단한다.
