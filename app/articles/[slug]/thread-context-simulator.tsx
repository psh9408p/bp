"use client";

import { useId, useState } from "react";
import "./thread-context-simulator.css";

const scenarios = {
  design: { relevant: 8, rebuild: 4 },
  search: { relevant: 2, rebuild: 3 },
};

const maximumHistory = 30;
const percent = (units: number) => `${(units / maximumHistory) * 100}%`;

export function ThreadContextSimulator() {
  const id = useId();
  const [task, setTask] = useState<keyof typeof scenarios>("design");
  const [history, setHistory] = useState(14);
  const { relevant, rebuild } = scenarios[task];
  const extra = history - relevant;

  return (
    <div className="thread-context-simulator">
      <div className="thread-context-controls">
        <label className="thread-context-field">
          다음 작업
          <select value={task} onChange={(event) => setTask(event.target.value === "search" ? "search" : "design")}>
            <option value="design">모바일 인터랙션 개선</option>
            <option value="search">검색 기능 개발</option>
          </select>
        </label>
        <label className="thread-context-field" htmlFor={id}>
          이전 대화 분량 · {history}단위
          <input
            id={id}
            type="range"
            min={scenarios.design.relevant}
            max={maximumHistory}
            value={history}
            onChange={(event) => setHistory(event.target.valueAsNumber)}
            aria-valuetext={`${history}단위`}
          />
        </label>
      </div>
      <div className="thread-context-results" aria-live="polite" aria-atomic="true">
        <div>
          <div className="thread-context-row"><strong>기존 스레드 이어가기</strong><span>{history}단위</span></div>
          <div className="thread-context-track" aria-hidden="true">
            <span className="thread-context-relevant" style={{ width: percent(relevant) }} />
            <span className="thread-context-extra" style={{ width: percent(extra) }} />
          </div>
          <p>필요한 맥락 {relevant} + 이번 작업에 필요 없는 기록 {extra}</p>
        </div>
        <div>
          <div className="thread-context-row"><strong>새 스레드 열기</strong><span>{relevant + rebuild}단위</span></div>
          <div className="thread-context-track" aria-hidden="true">
            <span className="thread-context-relevant" style={{ width: percent(relevant) }} />
            <span className="thread-context-rebuild" style={{ width: percent(rebuild) }} />
          </div>
          <p>다시 전달할 맥락 {relevant} + 맥락을 다시 파악하는 부담 {rebuild}</p>
        </div>
      </div>
    </div>
  );
}
