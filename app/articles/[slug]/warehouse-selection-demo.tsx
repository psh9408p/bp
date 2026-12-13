"use client";

import { useState } from "react";
import { boxes, getInventory } from "./warehouse-data";
import "./warehouse-demo.css";
import "./warehouse-selection-demo.css";

const shelf = boxes.slice(0, 3);
const initial = shelf[1];
const savedIndex = getInventory(false, initial.id).index;

function Parcel({ hidden }: { hidden: boolean }) {
  return (
    <svg viewBox="0 0 164 128" aria-hidden="true" className="parcel">
      <path fill="var(--parcel-edge)" d="M6 93 52 71 158 93 158 100 112 123 6 101Z" />
      <path fill="var(--border)" d="M6 93 52 70 158 93 112 116Z" />
      <path fill="var(--surface)" d="M10 94 112 116 112 120 10 98Z" />
      {hidden ? (
        <path fill="none" stroke="var(--muted)" strokeDasharray="4 4"
          d="M18 88V25L55 7 146 26V89L109 108Z M18 25 109 45 146 26 M109 45V108" />
      ) : (
        <>
          <path fill="var(--parcel-side)" d="M18 25 55 7 146 26V89L109 108 18 88Z" />
          <path fill="var(--parcel-front)" d="M18 25 109 45V108L18 88Z" />
          <path fill="var(--parcel-top)" d="M18 25 55 7 146 26 109 45Z" />
          <path fill="var(--parcel-side)" d="M55 33 92 15 109 18.5 72 37V54L55 50Z" />
          <path fill="var(--surface)" d="M26 55 56 62V86L26 79Z" />
          <path stroke="var(--muted)" strokeWidth="2" d="M31 62 46 65 M31 68V75 M35 69V76 M41 70V77 M44 71V78 M50 72V79" />
          <path stroke="var(--parcel-edge)" strokeWidth="2" d="M88 92V81L85 84 M88 81 91 85 M96 94V83L93 86 M96 83 99 87" />
        </>
      )}
    </svg>
  );
}

export function WarehouseSelectionDemo() {
  const [readyOnly, setReadyOnly] = useState(false);
  const [byId, setById] = useState(false);
  const { visible, selected } = getInventory(readyOnly, initial.id);
  const current = byId ? selected : visible[savedIndex];

  return (
    <section className="warehouse selection-demo" id="warehouse-selection-demo" aria-label="필터에 따른 상품 선택 비교">
      <div className="warehouse-bar">
        <div role="group" aria-label="선택값 저장 방식">
          <button type="button" aria-pressed={!byId} onClick={() => setById(false)}>순번 저장</button>
          <button type="button" aria-pressed={byId} onClick={() => setById(true)}>상품 ID 저장</button>
        </div>
        <label>
          <input type="checkbox" checked={readyOnly} onChange={(event) => setReadyOnly(event.currentTarget.checked)} />
          출고 대기만 보기
        </label>
      </div>
      <div className="selection-shelf" role="group" aria-label="A랙 2층 첫 세 칸">
        {shelf.map((box) => {
          const index = visible.indexOf(box);
          const active = current?.id === box.id;
          return (
            <div key={box.id} className="selection-slot" data-selected={active}>
              <Parcel hidden={index < 0} />
              <span>{box.id}</span>
              <span>{index < 0 ? "필터로 숨김" : `순번 ${index}`}</span>
              {active && <strong>선택됨</strong>}
            </div>
          );
        })}
      </div>
      <div className="selection-result" role="status" aria-atomic="true">
        <span>저장한 값 <strong>{byId ? initial.id : `순번 ${savedIndex}`}</strong></span>
        <span>상세 패널 <strong>{current ? `${current.id} · ${current.name}` : "선택 없음"}</strong></span>
      </div>
    </section>
  );
}
