---
title: "Next.js App Router의 페이지 상태 보존 때문에 푸터 위치가 달라진 이유"
description: 링크로 홈에 돌아왔을 때와 새로고침했을 때 푸터 위치가 달라진 원인을 React Activity와 CSS 인접 형제 선택자로 추적합니다.
date: 2026-12-08
category: frontend
tags: [Next.js, React Activity, CSS 선택자, 디버깅]
cover: /covers/footer-position-on-navigation.webp
---

이 블로그의 홈에서는 푸터가 최근 글 섹션 바로 아래에 이어진다. 글 목록 페이지에서는 글이 몇 개 없어 화면에 여유가 생기면 푸터를 화면 맨 아래에 둔다.

문제는 홈에서 **전체 글 보기**를 눌러 글 목록(`/articles`)으로 이동한 뒤, 상단 로고를 눌러 홈(`/`)으로 돌아올 때 생겼다. 최근 글은 원래 자리에 있었지만 푸터가 화면 맨 아래로 내려가 그 사이에 큰 빈 공간이 생겼다. 주소창에서 홈을 직접 열거나 같은 화면에서 새로고침하면 푸터는 다시 본문 바로 아래에 표시됐다.

Chrome에서 뷰포트를 1014×1000px로 맞추고 페이지 맨 위에서 비교했다. 홈 본문의 하단은 두 경우 모두 화면 상단에서 442px이었다.

- **글 목록에서 로고 클릭** — 푸터가 963px에서 시작해 본문과 푸터 사이에 521px이 비었다.
- **홈에서 새로고침** — 푸터가 442px에서 시작해 본문 바로 아래에 놓였다.

![홈 화면 재구성. 왼쪽은 링크로 돌아온 뒤 본문과 푸터가 521px 떨어져 있고, 오른쪽은 새로고침 후 푸터가 본문 바로 아래에 붙어 있다.](/images/footer-position-comparison.webp)

## 링크로 이동한 뒤에도 이전 페이지가 DOM에 남았다

공통 레이아웃에는 세로 방향 flex를 사용했다. 푸터의 `margin-top: auto`는 내용이 짧을 때 남는 세로 공간을 채워 푸터를 아래로 밀었다. 홈에서는 여백을 `0`으로 덮어썼다.

```css
.site-footer { margin-top: auto; }
.home + .site-footer { margin-top: 0; }
```

`+`는 두 요소의 부모가 같고, 첫 번째 요소 바로 뒤에 두 번째 요소가 있을 때 매칭된다. 개발자 도구에서 푸터의 `previousElementSibling`을 확인해 보니 글 목록에서 돌아온 직후에는 이전 페이지의 `<main>`이 홈 본문과 푸터 사이에 있었다. [MDN · 인접 형제 결합자](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Next-sibling_combinator)

```text
링크로 홈에 돌아온 직후
main.home → 글 목록 main (display: none) → footer.site-footer

홈에서 새로고침한 직후
main.home → footer.site-footer
```

![링크로 돌아오면 display: none인 글 목록 main이 홈 main과 푸터 사이에 남는다. 새로고침하면 홈 main 바로 뒤에 푸터가 온다.](/images/footer-dom-comparison.webp)

당시 블로그는 Next.js 16.4.6 App Router에서 `cacheComponents: true`를 사용했다. 이 설정에서 Next.js는 페이지를 이동할 때 React의 `<Activity>`로 이전 화면을 숨겨 상태를 보존한다. 숨겨진 글 목록은 레이아웃에서 공간을 차지하지 않아도 DOM의 형제 순서에는 남는다. 그래서 링크로 돌아오면 홈의 예외 규칙이 매칭되지 않았고, 기본값인 `margin-top: auto`가 남는 공간을 채웠다. 새로고침한 상태에서 개발자 도구로 푸터 여백을 `auto`로 바꿨을 때도 본문 위치는 그대로였고 푸터만 화면 아래로 내려갔다. [Next.js · 페이지 이동 중 UI 상태 보존](https://nextjs.org/docs/app/guides/preserving-ui-state)

비슷한 문제가 생기면 링크로 이동했을 때와 새로고침했을 때 푸터 바로 앞의 요소, 선택자 매칭 여부, 계산된 여백을 비교할 수 있다. 아래 코드는 수정 전 선택자를 기준으로 한다.

```js
const footer = document.querySelector(".site-footer");

if (footer) {
  console.log({
    previousElement: footer.previousElementSibling,
    matchesHomeRule: footer.matches(".home + .site-footer"),
    marginTop: getComputedStyle(footer).marginTop,
  });
}
```

## `usePathname()`으로 홈의 푸터를 구분했다

푸터 위치를 결정하는 조건은 현재 페이지가 홈인지였다. 공통 레이아웃은 푸터 내용을 전달하고, 작은 클라이언트 컴포넌트인 `SiteFooter`에서 `usePathname()`으로 현재 경로를 읽어 `/`일 때만 `site-footer--home` 클래스를 붙였다. CSS는 이 클래스가 붙은 푸터의 위쪽 여백을 `0`으로 설정한다. 글 목록의 `<main>`이 DOM에 남아 있어도 홈 푸터에는 같은 규칙이 적용된다. [Next.js · usePathname](https://nextjs.org/docs/app/api-reference/functions/use-pathname)

수정 당시 데스크톱 1014px과 모바일 390px 너비에서 직접 접속, 링크로 복귀, 새로고침을 비교했다. 각 너비에서 세 방식 모두 푸터가 홈 본문 바로 아래에 놓였고, 짧은 글 목록에서는 화면 하단에 놓였다. [워크트리 글](/articles/git-worktree-parallel-work)의 시뮬레이터에서 단계를 선택한 뒤 홈에 다녀왔을 때도 선택이 유지됐다.

## 참고 자료

- [MDN · 인접 형제 결합자](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/Next-sibling_combinator)
- [Next.js · 페이지 이동 중 UI 상태 보존](https://nextjs.org/docs/app/guides/preserving-ui-state)
- [Next.js · usePathname](https://nextjs.org/docs/app/api-reference/functions/use-pathname)

*자료 확인일 2026년 12월 8일*
