---
title: "3D 물류창고 ② 필터를 켰더니 선택한 박스의 번호가 바뀌었다"
description: Three.js의 instanceId가 달라져도 같은 상품을 가리키도록 선택 상태를 설계하고, 3D 화면과 React 조작 패널이 공유할 값을 정합니다.
date: 2026-12-13
dayOrder: 2
category: frontend
tags: [Three.js, React, Raycasting, UI 컴포넌트, 디자인 시스템]
cover: /covers/warehouse-isometric.webp
---

[1편의 3D 물류창고](/articles/warehouse-rendering#warehouse-demo)에서 **인스턴싱**을 켜고 P-102 머그컵을 선택해 보자. 처음 표시되는 `instanceId`는 1이다. **출고 대기만 보기**를 켜면 0이 된다.

머그컵은 여전히 A랙 2층 2열에 있다. 물건을 옮기지도 않았는데 무엇 때문에 번호가 바뀌었을까?

## 화면에 그린 순서와 선반의 위치

아래는 A랙 2층의 첫 세 칸이다. P-101 유리컵은 보관 중이고, P-102 머그컵과 P-103 접시는 출고 대기 중이다. 머그컵을 선택한 순간에 저장할 수 있는 값은 두 가지다. 화면에 그린 순번인 `1`과 상품 ID인 `P-102`다.

**순번 저장**을 선택한 채로 **출고 대기만 보기**를 켜 보자. 필터를 그대로 두고 **상품 ID 저장**으로 바꾸면 어느 박스가 선택될까?

<!-- warehouse-selection-demo -->

필터를 켜면 첫 칸이 비어도 머그컵은 두 번째 칸에 그대로 있다. 반면 그리기 순번은 보이는 박스만 0부터 다시 세기 때문에 머그컵이 0번, 접시가 1번이 된다. 저장해 둔 순번 1을 그대로 읽으면 상세 패널에는 접시가 뜬다.

1편의 뷰어에서는 박스를 클릭한 순간에만 인스턴스 번호로 상품을 찾고, 선택 상태에는 상품 ID를 저장한다.

## 박스를 클릭한 순간에 ID로 바꾸기

마우스가 가리키는 곳에 어떤 박스가 있는지 확인하려면 먼저 포인터 위치를 캔버스 기준으로 변환해야 한다. 블로그 본문 안에 있는 뷰어는 화면 위쪽과 양옆에 여백이 있다. 브라우저 전체 너비와 높이로 나누면 클릭한 곳과 실제로 검사하는 지점이 어긋난다.

```ts
const rect = canvas.getBoundingClientRect();
const point = new THREE.Vector2(
  2 * (clientX - rect.left) / rect.width - 1,
  1 - 2 * (clientY - rect.top) / rect.height,
);

ray.setFromCamera(point, camera);
```

[Three.js의 Raycaster](https://threejs.org/docs/pages/Raycaster.html)는 이 지점에서 카메라가 바라보는 방향으로 광선을 쏘고, 물체와 만난 지점을 가까운 순서대로 돌려준다. 인스턴싱 방식에서 선택을 처리하는 부분을 간추리면 다음과 같다.

```ts
const [hit] = ray.intersectObjects([shelves, batch], false);
if (!hit || hit.object === shelves) return;

const index = hit.instanceId;
if (index === undefined) return;

const box = visible[index];
if (box) setSelectedId(box.id);
```

박스 외에 선반도 검사 대상에 넣었다. 기둥을 클릭했는데 그 뒤에 가려진 상품이 선택되는 일을 막기 위해서다. 또 `if (!index)`로 검사하면 맨 앞 상품인 0번을 놓치기 때문에 값이 없는 경우만 걸러야 한다.

이 코드에서 가장 중요한 조건은 `visible`의 순서다. **행렬을 채울 때 사용한 배열과 클릭 결과를 해석하는 배열이 같아야 한다.** 상품 목록을 이름순으로 정렬하고 싶다면 표시용 배열을 따로 만들어야 한다.

## 필터에서 사라진 상품은 어떻게 할까?

선택 상태에는 [React 문서에서 설명하는 방식](https://react.dev/learn/choosing-the-state-structure)처럼 ID 하나만 둔다. 박스의 강조색과 상품 목록의 선택값, 상세 패널의 위치 정보는 같은 ID를 따라간다.

그런데 P-101 유리컵을 선택한 채로 출고 대기 필터를 켠다면 어떻게 해야 할까? 이때는 ID를 올바르게 저장해도 유리컵이 화면에서 사라진다.

이 뷰어에서는 선택을 해제했다. 상세 패널을 보고 있는 사용자가 화면에서 해당 박스를 찾을 수 있어야 한다고 봤기 때문이다. 필터를 풀어도 이전 선택을 자동으로 복원하지 않는다. 반대로 특정 상품을 계속 추적하는 관제 화면이라면 선택은 유지하고 ‘현재 필터에서 숨김’이라고 알려주는 편이 나을 수 있다.

## 조작 패널에서 재사용할 부분

마우스로 창고를 돌리는 동안에는 회전 슬라이더의 숫자도 따라 움직인다. 반대로 키보드로 슬라이더를 움직이면 창고가 돌아간다. 슬라이더가 각도를 따로 저장하면 두 입력이 같은 값을 가리키도록 맞춰야 할 곳이 늘어난다.

그래서 회전과 확대에 같은 `RangeControl`을 사용하고, 현재 값은 뷰어에서 전달했다.

```tsx
<RangeControl
  label="회전" min={-180} max={180}
  value={angle} unit="°" onChange={setAngle}
/>
<RangeControl
  label="확대" min={75} max={165}
  value={zoom} unit="%" onChange={setZoom}
/>
```

공통으로 묶은 건 이름, 범위, 값, 단위, 변경 이벤트다. 각도를 바꿔 카메라의 위치를 계산하는 코드와 확대율에 맞춰 보이는 범위를 조정하는 코드는 Three.js 쪽에 남겼다.

디자인도 블로그가 이미 사용하는 간격, 강조색, 키보드 포커스 변수를 그대로 가져왔다. 값이 `9°`에서 `-180°`로 바뀌어도 손잡이가 밀리지 않도록 숫자 영역에는 고정 폭과 고정 너비 숫자를 적용했다. 키보드 사용자는 기본 범위 입력의 방향키 조작을 그대로 쓸 수 있고, 스크린 리더에는 단위를 붙인 값을 전달한다.

처음 이 예시에서 정해야 했던 건 박스를 클릭하면 무엇을 저장하느냐였다. 같은 질문이 조작 패널에서도 반복됐다. 창고 화면과 상품 목록은 같은 상품 ID를, 드래그와 슬라이더는 같은 회전 각도를 읽는다. 한쪽에서 값을 바꾸고 다른 쪽에서 바로 확인할 수 있게 만든 이유다.

[창고에서 P-101과 P-102를 바꿔 가며 필터 동작 확인하기](/articles/warehouse-rendering#warehouse-demo)

## 참고 자료

- [Three.js · Raycaster](https://threejs.org/docs/pages/Raycaster.html)
- [Three.js · InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)
- [React · Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)

*자료 확인일 2026년 12월 13일*
