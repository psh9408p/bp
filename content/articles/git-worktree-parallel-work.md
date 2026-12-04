---
title: "스레드를 나눴는데 왜 코드가 섞일까? Git worktree로 병렬 작업하기"
description: 같은 폴더에서 두 스레드가 작업할 때 변경이 섞이는 이유와 Git worktree로 작업 폴더를 나누는 기준을 살펴봅니다.
date: 2026-12-04
category: ai
tags: [Git, Worktree, AI 코딩 에이전트, 개발 워크플로]
cover: /covers/git-worktree-parallel-work-branching.webp
---

[이전 글](/articles/ai-coding-agent-threads)에서는 AI 코딩 에이전트와 작업할 때 대화를 언제 나누면 좋을지 살펴봤다. 홈 화면을 다듬는 일과 검색 기능을 만드는 일은 목표가 다르니 스레드를 따로 열 수 있다. 그런데 두 작업을 동시에 진행하면, 대화를 나눴는데도 한쪽에서 수정한 코드가 다른 쪽에 나타날 수 있다.

스레드는 대화와 작업 기록을 이어가는 단위다. 도구마다 이름이 달라 VS Code에서는 비슷한 작업 단위를 **세션**이라고 부른다. Git worktree는 같은 저장소의 코드를 여러 폴더에 체크아웃해 작업할 수 있게 하는 Git 기능이다. 터미널에서 `git worktree`로 직접 쓸 수 있고, Codex와 VS Code에서도 작업 환경을 고를 때 사용할 수 있다. [Git · git-worktree](https://git-scm.com/docs/git-worktree) · [VS Code · Understand AI agents](https://code.visualstudio.com/docs/agents/concepts/agents) · [OpenAI · Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees)

## 두 스레드가 같은 파일을 수정하면

홈 화면의 글 목록 간격을 조정하던 중, 새 스레드를 열어 검색 버튼을 추가한다고 가정해 보자. 두 작업 모두 `app/page.tsx`를 건드린다.

두 스레드가 같은 `blog/` 폴더를 쓰면 검색 스레드는 이미 간격이 바뀐 파일을 읽는다. 검색 버튼까지 추가한 뒤 `git diff`를 보면 두 작업의 변경이 한곳에 나온다. 같은 부분을 거의 동시에 수정하면 한쪽의 수정이 실패하거나 덮일 수도 있다. **두 스레드가 같은 작업 폴더에서 파일을 읽고 쓰기 때문이다.** [VS Code · Work with agents in worktrees](https://code.visualstudio.com/docs/agents/run/worktrees)

## 검색 작업에 워크트리를 만들면

검색 작업을 시작하기 전에 `blog-search/` 워크트리를 만든다. 홈 스레드는 `blog/`에서 간격을 수정하고, 검색 스레드는 `blog-search/`에서 버튼을 추가한다. 두 폴더는 커밋 이력과 브랜치 정보를 공유하면서, 작업 중인 파일과 스테이징 상태는 각자 관리한다. [Git · git-worktree](https://git-scm.com/docs/git-worktree)

아래 예시에서 홈 간격을 수정한 다음 검색 버튼을 추가해 보자. 별도 워크트리 옵션을 켜면 같은 두 변경이 폴더별로 어떻게 보이는지 비교할 수 있다.

<!-- worktree-simulator -->

워크트리를 나누면 각 작업의 변경을 따로 검토할 수 있다. 같은 코드 줄을 서로 다르게 수정했다면, 브랜치를 합칠 때 충돌을 해결해야 할 수 있다.

## 언제 나누고, 언제 같은 폴더를 쓸까?

- **홈 수정이 끝나기 전에 독립적인 검색 작업도 시작한다.** 검색에 별도 워크트리를 쓴다. 두 작업을 동시에 진행하면서 각각의 변경을 검토할 수 있다.
- **홈 작업을 마치고 검색에 착수한다.** 같은 폴더에서 새 스레드를 시작해도 된다. 작업이 순서대로 진행된다.
- **방금 추가한 검색 버튼을 화면에 맞게 다듬는다.** 같은 워크트리에서 이어간다. 다음 작업에서 방금 바꾼 파일을 바로 읽고 실행해야 하기 때문이다.

스레드를 나눌 때는 “앞에서 나눈 대화가 다음 작업에도 필요한가?”를 묻는다. 워크트리를 나눌 때는 “두 작업이 지금 편집 중인 파일을 공유해야 하는가?”를 묻는다.

## 참고 자료

- Git 워크트리의 생성과 공유하는 저장소 정보. [Git · git-worktree](https://git-scm.com/docs/git-worktree)
- 에이전트 세션의 개념과 작업 환경. [VS Code · Understand AI agents](https://code.visualstudio.com/docs/agents/concepts/agents)
- 같은 폴더와 별도 워크트리에서 에이전트를 실행하는 방법. [VS Code · Work with agents in worktrees](https://code.visualstudio.com/docs/agents/run/worktrees)
- Codex에서 별도 워크트리로 작업을 시작하는 방법. [OpenAI · Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees)

*자료 확인일 2026년 12월 4일*
