"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import { useFloatingCover } from "./floating-cover";

type Project = {
  title: string;
  description: string;
  cover?: string;
};

export function ProjectItem({ project }: { project: Project }) {
  const { triggerProps, cover } = useFloatingCover<HTMLLIElement>(project.cover);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <li className="project-item" {...triggerProps}>
      <h3 data-cover-title data-cover-text>
        {project.cover ? <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>{project.title}</button> : project.title}
      </h3>
      <p data-cover-text>{project.description}</p>
      {cover}
      {project.cover && (
        <dialog className="project-preview" ref={dialog} aria-labelledby={titleId}>
          <header>
            <div><p>프로젝트 미리보기</p><h2 id={titleId}>{project.title}</h2></div>
            <form method="dialog"><button type="submit" autoFocus>닫기</button></form>
          </header>
          <Image src={project.cover} width={512} height={320} alt={`${project.title} 화면 예시`} />
        </dialog>
      )}
    </li>
  );
}
