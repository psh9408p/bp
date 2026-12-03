import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { projects } from "@/lib/projects";
import { ArticleList, ArticleResults } from "./article-list";
import { ProjectItem } from "./project-item";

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
        <div className="section-heading" data-entrance>
          <h2 id="projects-heading" data-cover-text>프로젝트</h2>
          <p className="section-note" data-cover-text>포트폴리오 표시 예시</p>
        </div>
        <ul className="project-list">
          {projects.map((project) => (
            <ProjectItem key={project.slug} project={project} />
          ))}
        </ul>
      </section>
    </main>
  );
}
