---
title: "3D 물류창고 ① 박스 36개를 그리는 데 왜 37번 호출했을까?"
description: Three.js로 만든 물류창고에서 개별 Mesh와 인스턴싱의 그리기 호출 수를 비교하고, 필터를 바꿀 때 어떤 데이터를 다시 쓰고 언제 해제할지 살펴봅니다.
date: 2026-12-13
category: frontend
tags: [Three.js, WebGL, InstancedMesh, 메모리 관리]
cover: /covers/warehouse-isometric.webp
---

창고에 랙 세 줄을 놓고, 각 랙에 박스를 두 층으로 여섯 개씩 채웠다. 박스는 모두 36개다. 이 장면을 한 번 그릴 때 Three.js가 기록한 그리기 호출은 37회였다.

박스가 36개니까 나머지 한 번은 어디에 쓰였을까? 반대로 박스를 전부 묶어서 그리면 얼마나 줄어들까?

물류창고 모니터링 화면을 가정하고 이 글에 작은 뷰어를 만들었다. 상품과 재고 상태는 예시 데이터다. 그리기 호출 수는 브라우저에서 장면을 그린 직후에 읽는다.

## 같은 창고를 두 가지 방식으로 그려보기

기본 시점에서 **개별 Mesh**와 **인스턴싱**을 번갈아 눌러 보자. 다음에는 **출고 대기만 보기**를 켜고 비교해 보자. 박스를 누르거나 상품 목록에서 선택할 수 있다. 좌우로 드래그하면 창고가 돌아간다.

<!-- warehouse-demo -->

기본 시점에서 개별 Mesh로 그리면 37회, 인스턴싱으로 그리면 2회다. 출고 대기 상품 24개만 남기면 각각 25회와 2회다. 확대해서 일부 박스가 화면 밖으로 나가면 개별 Mesh의 호출 수는 달라질 수 있다.

처음부터 바닥, 통로의 점선, 랙의 기둥과 선반을 전부 **하나의** `InstancedMesh`로 그렸다. 생김새는 다르지만 단위 정육면체를 길게 늘이거나 납작하게 누른 뒤 위치와 색을 바꿔 표현할 수 있었다. 이게 박스 36개 외에 남은 한 번이다.

## 이미 같은 Geometry를 쓰고 있는데 왜 36번 그릴까?

개별 Mesh 방식에서도 박스의 모양을 나타내는 Geometry와 송장 무늬가 들어간 Texture는 하나씩만 만들었다. 그 상태에서도 박스마다 그리기 명령이 따로 나간다. 데이터를 공유하는 일과 여러 박스를 한 번에 그리는 일은 별개다.

[Three.js의 InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)를 쓰면 동일한 Geometry와 Material을 쓰는 박스들을 묶을 수 있다. 각 박스가 들어갈 위치는 행렬에, 선택됐을 때 달라지는 색은 인스턴스별 색상에 기록했다.

```ts
batch.count = visible.length;

visible.forEach((box, i) => {
  const point = position(box);
  batch.setMatrixAt(i, new THREE.Matrix4().makeTranslation(point));
});

batch.instanceMatrix.needsUpdate = true;
batch.computeBoundingSphere();
```

필터를 바꾸면 보이는 박스만 배열 앞에서부터 다시 채운다. 마지막 두 줄은 각각 변경한 행렬을 GPU에 다시 전달하도록 표시하고, 박스 묶음이 차지하는 공간을 다시 계산한다. 이 공간은 카메라에 보이는지 판단하거나 마우스로 박스를 찾을 때 쓰인다.

여기서 한 가지 손해도 생긴다. 카메라를 확대하면 개별 Mesh 방식에서는 화면 밖으로 완전히 벗어난 박스를 하나씩 제외할 수 있다. 창고 전체를 한 묶음으로 만들면 일부만 보여도 묶음이 그리기 대상에 남는다. 규모가 커진다면 창고 전체를 한 번에 묶는 방식과 랙별로 나누는 방식을 같은 카메라 이동 경로에서 비교해 보고 싶다.

## 37회에서 2회로 줄었는데 메모리도 줄었을까?

이 뷰어에서는 두 방식을 즉시 전환할 수 있도록 개별 Mesh 36개와 InstancedMesh를 모두 만들어 둔다. 버튼을 누르면 어느 쪽을 그릴지만 바꾼다. 두 방식의 메모리 사용량을 비교하기에는 적합하지 않은 구조다.

오히려 필터를 켰을 때 메모리가 어떻게 달라지는지가 더 흥미롭다. 36개를 그리다가 24개만 남겨도 처음에 확보한 행렬 배열은 그대로다. [Three.js의 구현](https://github.com/mrdoob/three.js/blob/r187/src/objects/InstancedMesh.js)을 보면 인스턴스마다 32비트 실수 16개를 확보한다.

```text
36개 × 16개 값 × 4바이트 = 2,304바이트
```

이 값은 박스의 변환 행렬을 담은 배열 한 개의 크기다. 색상, 송장 텍스처, GPU에 올라간 데이터는 포함하지 않는다. 필터를 해제하면 다시 36칸이 필요하기 때문에 빈 12칸은 다음 갱신에 쓰도록 남겨 뒀다.

## 필터를 끌 때와 글을 떠날 때

박스 하나를 숨길 때마다 공용 텍스처를 해제하면 아직 화면에 남아 있는 박스도 같은 텍스처를 써야 한다. 그래서 리소스를 정리하는 시점을 뷰어 단위로 잡았다.

- **회전과 확대**에서는 카메라만 바꾼다. 가만히 두면 다음 프레임을 계속 요청하지 않는다.
- **상품 선택**에서는 박스 색을 바꾼다. 진열 위치는 그대로 둔다.
- **화면을 떠나 React 효과가 정리될 때**는 크기 감시를 중단하고 인스턴스 버퍼, 공용 Geometry, Material, Texture와 렌더러를 정리한다.

[이 블로그에서 페이지를 이동한 뒤에도 이전 화면이 DOM에 남았던 경험](/articles/footer-position-on-navigation)이 있다. [React의 Activity](https://react.dev/reference/react/Activity)는 화면을 숨길 때 효과를 정리한다. 이번에는 캔버스가 DOM에서 사라졌는지에 기대지 않고 뷰어를 생성한 효과에 정리 함수를 붙였다.

## 필터를 열 번 바꿔 보니

정말 버퍼를 다시 쓰고 있는지 확인하기 위해 Edge에서 뷰어 캔버스의 WebGL 2 `createBuffer`와 `deleteBuffer` 호출을 세어 봤다. 처음 개별 Mesh로 그렸을 때 생성 호출은 10회였다. 인스턴싱을 처음 켜자 12회가 됐다. 두 방식을 미리 만들어 뒀어도 실제 WebGL 버퍼가 처음부터 모두 만들어진 건 아니었다.

그다음 **인스턴싱 켜기 → 출고 대기만 보기 → 개별 Mesh로 돌아가기 → 필터 해제**를 10번 반복했다. 생성 호출은 여전히 누적 12회였다. 마지막으로 글 상단의 **글 목록**을 눌러 이동하자 삭제 호출이 12회 기록됐다.

이 결과로 확인한 범위는 이 뷰어에서 반복 조작 중 WebGL 버퍼를 추가로 만들지 않았다는 점이다. 삭제 요청을 보낸 시점에 GPU가 실제로 메모리를 회수했는지, 브라우저 전체에 누수가 없는지까지는 알 수 없다.

마지막으로 뷰어의 숫자는 [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)의 `renderer.info.render.calls`다. 호출이 35회 줄어든 것은 확인할 수 있지만 그만큼 FPS가 좋아졌다거나 브라우저 메모리가 줄었다고 해석할 수는 없다.

그런데 박스를 한꺼번에 그리면 클릭한 상품은 어떻게 찾을까? 인스턴싱을 켜고 P-102를 선택한 뒤 출고 대기 필터를 바꿔 보자. 상품은 그대로인데 번호가 달라진다. [2편에서는 이 번호를 선택 상태로 저장하면 생기는 문제](/articles/warehouse-selection)를 다룬다.

## 참고 자료

- [Three.js · InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)
- [Three.js r187 · InstancedMesh 구현](https://github.com/mrdoob/three.js/blob/r187/src/objects/InstancedMesh.js)
- [Three.js · WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [React · Activity](https://react.dev/reference/react/Activity)

*자료 확인일 2026년 12월 13일*
