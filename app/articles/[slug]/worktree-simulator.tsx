"use client";

import { useState } from "react";
import "./worktree-simulator.css";

const steps = [
  {
    label: "시작",
    homeChanged: false,
    searchChanged: false,
    sharedResult: "두 스레드가 같은 폴더에서 시작합니다.",
    separateResult: "검색 스레드는 기준 커밋에서 만든 별도 폴더에서 시작합니다.",
  },
  {
    label: "홈 간격 수정",
    homeChanged: true,
    searchChanged: false,
    sharedResult: "검색 스레드도 홈 간격이 바뀐 파일을 읽습니다.",
    separateResult: "홈 간격 변경은 blog/에서만 보입니다.",
  },
  {
    label: "검색 버튼 추가",
    homeChanged: true,
    searchChanged: true,
    sharedResult: "같은 파일의 diff에 두 작업의 변경이 함께 보입니다.",
    separateResult: "각 폴더의 diff에 해당 작업의 변경만 보입니다.",
  },
];

function Checkout({ folder, threads, changes }: {
  folder: string;
  threads: string;
  changes: string[];
}) {
  return (
    <div className="worktree-checkout">
      <p className="worktree-checkout-name"><code>{folder}</code> <span>{threads}</span></p>
      <p><code>git diff -- app/page.tsx</code></p>
      {changes.length > 0 ? (
        <ul>{changes.map((change) => <li key={change}>{change}</li>)}</ul>
      ) : <p>변경 없음</p>}
    </div>
  );
}

export function WorktreeSimulator() {
  const [separate, setSeparate] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex];
  const homeChanges = step.homeChanged ? ["홈 간격 변경"] : [];
  const searchChanges = step.searchChanged ? ["검색 버튼 추가"] : [];

  return (
    <div className="worktree-simulator" role="group" aria-label="워크트리 비교 예시">
      <label className="worktree-mode">
        <input type="checkbox" checked={separate} onChange={(event) => setSeparate(event.currentTarget.checked)} />
        검색 작업을 별도 워크트리에서 진행
      </label>
      <div className="worktree-steps" role="group" aria-label="작업 단계">
        {steps.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={index === stepIndex} onClick={() => setStepIndex(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="worktree-checkouts">
        <Checkout
          folder="blog/"
          threads={separate ? "홈 스레드" : "홈 스레드, 검색 스레드"}
          changes={separate ? homeChanges : [...homeChanges, ...searchChanges]}
        />
        {separate && (
          <Checkout folder="blog-search/" threads="검색 스레드" changes={searchChanges} />
        )}
      </div>
      <p role="status">{separate ? step.separateResult : step.sharedResult}</p>
    </div>
  );
}
