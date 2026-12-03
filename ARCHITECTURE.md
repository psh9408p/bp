# ARCHITECTURE.md

## 목적
AI 기술 소개, 직접 적용한 실험, 프론트엔드 프로젝트를 기록하는 개인 기술 블로그. 향후 AI 콘텐츠 작성과 배포 자동화를 도입할 수 있도록 하되, 초기에는 블로그의 기본 틀만 구현한다.

## 기술 스택
- Next.js App Router, React, TypeScript
- Tailwind CSS (기존 스타일링 방식이 있다면 우선 유지)
- Markdown + frontmatter, Git 기반 콘텐츠 관리
- GitHub, Vercel

## MVP 범위
- 메인 페이지, 글 목록 및 상세
- Markdown 파일을 읽어 글 목록과 상세 페이지를 렌더링
- DESIGN.md의 Ultra Minimal 디자인 및 반응형 UI
- 기본 페이지 제목/설명 메타데이터
- 로컬 실행 및 빌드 검증, 배포 가능한 상태 확보

## 기본 구조
```text
src/
  app/
    page.tsx
    layout.tsx
    articles/
      page.tsx
      [slug]/page.tsx
    projects/page.tsx
    about/page.tsx
  components/
  lib/content.ts
content/
  articles/
public/
AGENTS.md
DESIGN.md
ARCHITECTURE.md
```
구조는 예시이며 기존 프로젝트를 우선한다. 실제 사용하는 파일만 생성한다. 실험 글은 초기에는 카테고리로 구분한다.

## 콘텐츠
Markdown frontmatter의 최소 필드: title, description, date, tags. URL slug는 파일명으로 정한다. AI 자동 생성 글은 실행 가능한 MDX나 raw HTML로 처리하지 않는다. 초안은 공개 content 디렉터리 밖에 둔다.

첫 글의 Thread Context Simulator는 글 상세 라우트가 해당 글의 지정 위치에 삽입하는 React 컴포넌트다. 조작 상태는 브라우저에서만 관리하며 본문은 정적 HTML로 렌더링한다. Markdown의 raw HTML은 계속 제외한다.

## 실행 및 배포
Markdown → Next.js 빌드 시 정적 페이지 생성 → Vercel.
Server Components를 기본으로 하고 실제 인터랙션이 필요한 부분만 Client Components로 구현한다. GitHub의 production 브랜치 변경을 Vercel 배포와 연결할 수 있다. 별도 서버나 DB는 초기에는 만들지 않는다.

## 향후 확장 (현재 구현하지 않음)
필요해지면 사용자 판단에 따라 AI 작성 스크립트, GitHub Actions, PR 기반 검수 및 배포, 정보 수집, 검색, RSS 등을 개별 도입한다. AI 모델, 실행 방식, 자동화 주기, 검증 방식은 해당 단계에서 결정한다. 방문자 요청과 AI 생성 작업은 분리한다.

## 완료 기준
공개 Markdown 글이 목록과 상세 페이지에 정상적으로 표시되고, 반응형 디자인과 로컬 빌드가 동작한다. 자동화, DB, CMS, RAG, 멀티 에이전트, 관리자 기능 및 미래용 추상화는 MVP 완료 조건이 아니다.
