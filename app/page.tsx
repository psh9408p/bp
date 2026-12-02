import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { ArticleList, ArticleResults } from "./article-list";
import { ProjectItem } from "./project-item";

const previewProjects = [
  {
    title: "Prompt Notebook",
    description: "프롬프트와 응답을 버전별로 기록하고 비교하는 작업 공간.",
    cover: "/covers/prompt-notebook.png",
  },
  {
    title: "Reading Queue",
    description: "읽을 기술 문서와 짧은 메모를 한곳에 모으는 북마크 도구.",
    cover: "/covers/reading-queue.png",
  },
];

export default function Home() {
  const articles = getPublicArticles().map(toArticleSummary);

  return (
    <main id="main-content" className="shell home" tabIndex={-1}>
      <section id="articles" aria-labelledby="articles-heading">
        <Suspense fallback={<ArticleResults title="글 아카이브" articles={articles} />}>
          <ArticleList title="글 아카이브" articles={articles} />
        </Suspense>
      </section>

      <section id="projects" aria-labelledby="projects-heading">
        <div className="section-heading">
          <h2 id="projects-heading" data-cover-text>프로젝트</h2>
          <p className="section-note" data-cover-text>포트폴리오 표시 예시</p>
        </div>
        <ul className="project-list">
          {previewProjects.map((project) => (
            <ProjectItem key={project.title} project={project} />
          ))}
        </ul>
      </section>
    </main>
  );
}
