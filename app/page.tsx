import Link from "next/link";
import { Suspense } from "react";
import { getPublicArticles, toArticleSummary } from "@/lib/content";
import { ArticleList, ArticleRows } from "./article-list";

const previewProjects = [
  {
    title: "Prompt Notebook",
    description: "프롬프트와 응답을 버전별로 기록하고 비교하는 작업 공간.",
    tags: ["React", "AI SDK"],
    icon: "⌘",
  },
  {
    title: "Reading Queue",
    description: "읽을 기술 문서와 짧은 메모를 한곳에 모으는 북마크 도구.",
    tags: ["Next.js", "TypeScript"],
    icon: "▤",
  },
];

export default function Home() {
  const recentArticles = getPublicArticles().slice(0, 5).map(toArticleSummary);

  return (
    <main id="main-content" className="shell home" tabIndex={-1}>
      <section className="intro" id="about" aria-labelledby="intro-heading">
        <h1 id="intro-heading">AI와 프론트엔드로 실험하고,<br />만드는 것들에 대한 기록.</h1>
        <p>새로운 기술을 써보고 실제로 적용하며 배운 것들을 정리합니다.</p>
      </section>

      <section id="articles" aria-labelledby="articles-heading">
        <div className="section-heading">
          <h2 id="articles-heading">최근 글</h2>
          <Link href="/articles" className="text-link">전체 보기 <span aria-hidden="true">→</span></Link>
        </div>
        <Suspense fallback={<ArticleRows articles={recentArticles} />}>
          <ArticleList articles={recentArticles} />
        </Suspense>
      </section>

      <section id="projects" aria-labelledby="projects-heading">
        <div className="section-heading">
          <h2 id="projects-heading">Projects</h2>
        </div>
        <p className="section-note">포트폴리오에 표시될 프로젝트 예시입니다.</p>
        <ul className="project-list">
          {previewProjects.map((project) => (
            <li key={project.title} className="project-item">
              <span className="project-icon" aria-hidden="true">{project.icon}</span>
              <div className="project-content">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="tags" aria-label="사용 기술">
                  {project.tags.map((tag) => <li className="tag" key={tag}>{tag}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
