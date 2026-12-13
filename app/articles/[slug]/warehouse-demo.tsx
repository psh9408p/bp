"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { getInventory } from "./warehouse-data";
import type { createWarehouse } from "./warehouse-scene";
import "./warehouse-demo.css";

function RangeControl({ label, min, max, value, unit, onChange }: {
  label: string;
  min: number;
  max: number;
  value: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="warehouse-range">
      {label}
      <input type="range" min={min} max={max} value={value} aria-label={label}
        aria-valuetext={value + unit} onChange={(event) => onChange(event.currentTarget.valueAsNumber)} />
      <span>{value}{unit}</span>
    </label>
  );
}

export function WarehouseDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createWarehouse> | null>(null);
  const drag = useRef<{ x: number; y: number; angle: number; moved: boolean } | null>(null);
  const [angle, setAngle] = useState(33);
  const [zoom, setZoom] = useState(100);
  const [instanced, setInstanced] = useState(false);
  const [readyOnly, setReadyOnly] = useState(false);
  const [selectedId, setSelectedId] = useState("P-102");
  const [calls, setCalls] = useState<number>();
  const [unavailable, setUnavailable] = useState(false);
  const { visible, selected, index } = getInventory(readyOnly, selectedId);

  const redraw = useEffectEvent(() => {
    setCalls(scene.current?.draw({ angle, zoom, instanced, visible, selectedId }));
  });

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let cancelled = false;
    const resize = new ResizeObserver(() => redraw());
    function lost(event: Event) {
      event.preventDefault();
      setUnavailable(true);
      setCalls(undefined);
    }
    function restored() {
      setUnavailable(false);
      redraw();
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || cancelled) return;
      observer.disconnect();
      import("./warehouse-scene").then(({ createWarehouse }) => {
        if (cancelled) return;
        scene.current = createWarehouse(element);
        element.addEventListener("webglcontextlost", lost);
        element.addEventListener("webglcontextrestored", restored);
        resize.observe(element);
        restored();
      }).catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      resize.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", restored);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (scene.current && !unavailable) redraw();
  }, [angle, zoom, instanced, visible, selectedId, unavailable]);

  return (
    <section className="warehouse" id="warehouse-demo" aria-label="3D 물류창고 실습">
      <div className="warehouse-bar">
        <div role="group" aria-label="박스 렌더링 방식">
          <button type="button" disabled={unavailable} aria-pressed={!instanced}
            onClick={() => setInstanced(false)}>개별 Mesh</button>
          <button type="button" disabled={unavailable} aria-pressed={instanced}
            onClick={() => setInstanced(true)}>인스턴싱</button>
        </div>
        <label><input type="checkbox" checked={readyOnly} onChange={(event) => {
          const checked = event.currentTarget.checked;
          setReadyOnly(checked);
          if (checked && !selected?.ready) setSelectedId("");
        }} />출고 대기만 보기</label>
      </div>
      <div className="warehouse-stage">
        <canvas ref={canvas} role="img" aria-label="3개 랙에 놓인 박스. 아래 목록에서도 상품을 선택할 수 있습니다."
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, angle, moved: false };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!event.isPrimary || !start) return;
            const dx = event.clientX - start.x;
            if (Math.hypot(dx, event.clientY - start.y) > 4) start.moved = true;
            if (!start.moved) return;
            const next = Math.round(start.angle - dx * 270 / event.currentTarget.clientWidth);
            setAngle(((next + 180) % 360 + 360) % 360 - 180);
          }}
          onPointerUp={(event) => {
            if (!event.isPrimary) return;
            if (drag.current && !drag.current.moved) {
              const id = scene.current?.pick(event.clientX, event.clientY);
              if (id) setSelectedId(id);
            }
            drag.current = null;
          }}
          onLostPointerCapture={(event) => { if (event.isPrimary) drag.current = null; }} />
        {(unavailable || calls === undefined) && (
          <span role="status">{unavailable
            ? "3D 화면을 열 수 없습니다. 아래 목록에서 상품과 필터를 확인하세요."
            : "3D 창고 불러오는 중…"}</span>
        )}
      </div>
      <div className="warehouse-summary" role="status">
        <span>박스 {visible.length}개</span>
        <span>장면 전체 Draw Calls <strong>{unavailable ? "—" : calls ?? "…"}</strong></span>
      </div>
      <fieldset disabled={unavailable} className="warehouse-camera" aria-label="카메라 조작">
        <RangeControl label="회전" min={-180} max={180} value={angle} unit="°" onChange={setAngle} />
        <RangeControl label="확대" min={75} max={165} value={zoom} unit="%" onChange={setZoom} />
        <button type="button" onClick={() => { setAngle(33); setZoom(100); }}>시점 초기화</button>
      </fieldset>
      <div className="warehouse-details">
        <label>상품
          <select value={selectedId} onChange={(event) => setSelectedId(event.currentTarget.value)}>
            <option value="">선택 해제</option>
            {visible.map((box) => <option key={box.id} value={box.id}>{box.id} · {box.name}</option>)}
          </select>
        </label>
        <span role="status">{selected
          ? `${selected.rack}랙 ${selected.tier + 1}층 ${selected.column + 1}열 · ${selected.ready ? "출고 대기" : "보관 중"} · ${instanced ? "instanceId" : "배열 순번"} ${index}`
          : "박스나 목록에서 상품을 선택하세요."}</span>
      </div>
    </section>
  );
}
