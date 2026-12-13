# 게시글 주제 색인

새 글을 쓰기 전에 주제·키워드로 관련 글을 찾고 링크에서 원문을 확인한다. 공개할 글이 추가될 때마다 검색에 쓸 키워드 3~5개, 원문 링크, 한 줄 요약을 표에 한 줄 추가한다.

## 새 글 작성 체크리스트

- 새 게시글의 초안을 처음 보여줄 때, 플로팅 썸네일용 이미지 시안 3개를 본문 초안과 함께 채팅에 표시한다.
- 시안은 16:10 비율로 준비하고, 각 이미지에 번호와 한 줄 설명을 붙인다.
- 사용자가 시안을 선택하고 파일 변경을 승인하면, 선택한 이미지 1개를 `public/covers/`에 저장하고 게시글의 `cover`에 연결한다.
- 본문 마지막에 `## 참고 자료` 섹션을 두고 출처 링크를 목록으로 정리한다. 출처 항목별 확인일과 갱신일 표기는 생략하고, 목록 아래에 빈 줄을 둔 뒤 `*자료 확인일 YYYY년 M월 D일*`을 한 줄로 적는다.

## 기존 게시글

| 주제·키워드 | 게시글 | 한 줄 요약 |
| --- | --- | --- |
| Codex, 스레드 분리, 컨텍스트 관리, 작업 전환, Git worktree | [AI 코딩 에이전트, 스레드는 언제 나누는 게 좋을까?](content/articles/ai-coding-agent-threads.md) | 작업 맥락을 이어갈 때와 새 스레드로 나눌 때의 기준을 설명하고, 병렬 작업에 쓰는 Git worktree를 후속 주제로 예고한다. |
| Git worktree, 병렬 작업, 스레드 분리, 작업 폴더, 변경 충돌 | [스레드를 나눴는데 왜 코드가 섞일까? Git worktree로 병렬 작업하기](content/articles/git-worktree-parallel-work.md) | 두 스레드가 작업 폴더를 공유할 때 생기는 문제와 워크트리를 나누는 기준을 인터랙티브 예시로 설명한다. |
| Next.js, React Activity, CSS 선택자, 푸터 | [Next.js App Router의 페이지 상태 보존 때문에 푸터 위치가 달라진 이유](content/articles/footer-position-on-navigation.md) | 숨겨진 이전 페이지가 인접 형제 선택자에 미치는 영향을 추적하고 현재 경로로 홈 푸터 위치를 결정한다. |
| Three.js, WebGL, InstancedMesh, Draw Call, 메모리 | [3D 물류창고 ① 박스 36개를 그리는 데 왜 37번 호출했을까?](content/articles/warehouse-rendering.md) | 창고 뷰어에서 개별 Mesh와 인스턴싱의 호출 수를 비교하고 공유 리소스의 수명을 살펴본다. |
| Three.js, Raycasting, React, 상품 선택, 디자인 시스템 | [3D 물류창고 ② 필터를 켰더니 선택한 박스의 번호가 바뀌었다](content/articles/warehouse-selection.md) | 인스턴스 번호를 상품 ID로 변환해 필터와 선택 상태를 동기화하고 회전·확대 컨트롤을 재사용한다. |
