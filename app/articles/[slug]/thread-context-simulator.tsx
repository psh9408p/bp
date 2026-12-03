"use client";

import { useId, useState } from "react";
import "./thread-context-simulator.css";

const scenarios = [
  {
    title: "썸네일 동작 이어서 수정",
    request: "홈에서 방금 맞춘 썸네일 동작을 전체 글 목록에도 적용해 줘.",
    kept: "홈에서 정한 대로 적용할게요. 마우스·키보드에서 썸네일을 띄우고, 터치에서는 첫 탭에 글이 열리도록 확인하겠습니다.",
    fresh: "‘방금 맞춘 동작’에서 어떤 규칙을 유지할까요? 특히 터치에서 첫 탭에 글을 열지 확인해 주세요.",
    result: "이 예에서는 새 스레드에 ‘방금 맞춘 동작’이 어떤 동작인지 한 번 더 전달합니다.",
    handoff: {
      message: "마우스·키보드에서는 썸네일을 띄우고, 터치에서는 첫 탭으로 글을 열어 줘.",
      reply: "확인했어요. 두 목록에 같은 입력 규칙을 적용하고 키보드와 터치 동작을 확인할게요.",
      result: "규칙을 한 줄 전달하니 두 스레드 모두 같은 작업을 시작할 수 있습니다.",
    },
  },
  {
    title: "제목 검색 새로 추가",
    request: "전체 글 목록에 제목 검색을 추가해 줘. 공개 글만 검색하고, 결과가 없으면 빈 상태를 보여 줘.",
    kept: "공개 글을 가져오는 로더를 찾아 제목 검색을 붙일게요. 앞서 정한 썸네일 동작과 커버 시안은 검색 조건과 별개로 두겠습니다.",
    fresh: "공개 글을 가져오는 로더를 찾아 제목 검색을 붙이고, 일치하는 글이 없을 때 빈 상태를 표시하겠습니다.",
    result: "요청만으로 검색 범위와 완료 조건이 정해집니다. 새 스레드에는 썸네일 작업 기록을 옮길 필요가 없습니다.",
  },
];

type Step = "ready" | "sent" | "shared";

function ExampleReply({ children }: { children: string }) {
  return (
    <div className="thread-context-message">
      <span className="thread-context-label">에이전트 응답 예시</span>
      <p>{children}</p>
    </div>
  );
}

export function ThreadContextSimulator() {
  const id = useId();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [step, setStep] = useState<Step>("ready");
  const scenario = scenarios[scenarioIndex];
  const sent = step !== "ready";
  const shared = step === "shared";

  return (
    <div className="thread-context-simulator">
      <label className="thread-context-field">
        해볼 작업
        <select value={scenarioIndex} onChange={(event) => {
          setScenarioIndex(event.currentTarget.selectedIndex);
          setStep("ready");
        }}>
          {scenarios.map(({ title }, index) => <option key={title} value={index}>{title}</option>)}
        </select>
      </label>

      <div className="thread-context-request">
        <span className="thread-context-label">양쪽에 보낼 같은 요청</span>
        <p>{scenario.request}</p>
        <button type="button" aria-disabled={sent} onClick={() => {
          if (!sent) setStep("sent");
        }}>
          {sent ? "양쪽에 보냈어요" : "양쪽에 요청 보내기"}
        </button>
      </div>

      <div className="thread-context-results">
        <section className="thread-context-option" aria-labelledby={`${id}-kept`}>
          <h4 id={`${id}-kept`}>기존 스레드 유지</h4>
          <div className="thread-context-history">
            <span className="thread-context-label">보내기 전 대화</span>
            <ul>
              <li>마우스를 올리거나 키보드로 포커스하면 썸네일을 띄운다.</li>
              <li>터치에서는 첫 탭으로 글을 연다.</li>
              <li>커버 이미지 시안 세 가지를 비교했다.</li>
            </ul>
          </div>
          {sent && <ExampleReply>{scenario.kept}</ExampleReply>}
        </section>

        <section className="thread-context-option" aria-labelledby={`${id}-fresh`}>
          <h4 id={`${id}-fresh`}>새 스레드로 분리</h4>
          <div className="thread-context-history">
            <span className="thread-context-label">보내기 전 대화</span>
            <p>이전 대화 없음</p>
          </div>
          {sent && <ExampleReply>{scenario.fresh}</ExampleReply>}
          {sent && scenario.handoff && (
            <div className="thread-context-handoff">
              <button type="button" aria-disabled={shared} onClick={() => {
                if (!shared) setStep("shared");
              }}>
                {shared ? "이전 동작을 전달했어요" : "이전에 정한 동작을 한 줄로 전달"}
              </button>
              {shared && (
                <>
                  <div className="thread-context-message">
                    <span className="thread-context-label">내가 보낸 맥락</span>
                    <p>{scenario.handoff.message}</p>
                  </div>
                  <ExampleReply>{scenario.handoff.reply}</ExampleReply>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      <p className="thread-context-takeaway" role="status">
        {shared ? scenario.handoff?.result : sent ? scenario.result : ""}
      </p>
    </div>
  );
}
