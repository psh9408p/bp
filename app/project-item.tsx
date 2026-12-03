"use client";

import Link from "next/link";
import type { Project } from "@/lib/projects";
import { useFloatingCover } from "./floating-cover";

export function ProjectItem({ project }: { project: Project }) {
  const { triggerProps, cover } = useFloatingCover<HTMLLIElement>(project.cover);

  return (
    <li className="project-item" {...triggerProps}>
      <div data-entrance>
        <h3 data-cover-title data-cover-text>
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        <p data-cover-text>{project.description}</p>
      </div>
      {cover}
    </li>
  );
}
