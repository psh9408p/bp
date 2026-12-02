---
title: Tool Calling을 활용한 AI Agent 설계
description: 모델의 도구 선택부터 실행 결과를 다시 전달하는 흐름까지 정리한 예시입니다.
date: 2026-12-02
category: ai
tags: [Tool Calling, AI SDK]
cover: /covers/tool-calling-flow.png
preview: true
---

## 도구 호출의 경계

사용자가 기술 문서를 찾는 상황을 가정해 봅니다. 모델은 질문에 답하는 데 필요한 정보가 부족하면 문서 검색 도구를 선택하고 검색어를 전달합니다.

앱은 호출 요청을 검증한 뒤 준비된 검색 도구를 실행합니다. 모델은 검색 결과를 바탕으로 답변을 작성합니다.

## 화면에서 표시할 상태

검색 중, 답변 작성 중, 응답 완료를 구분하면 사용자가 진행 상황을 이해하기 쉽습니다. 검색에 실패하면 재시도할 수 있는 위치와 안내 문구도 함께 설계합니다.

```ts
type Progress = "searching" | "writing" | "complete" | "failed";
```

답변이 도착하기 전에는 `searching`을 표시하고, 첫 문장이 나타나면 작성 중인 내용을 보여 줍니다.
