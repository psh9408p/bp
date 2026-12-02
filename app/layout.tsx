import type { Metadata } from "next";
import Link from "next/link";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { InputInteractions } from "./input-interactions";
import { ThemeToggle } from "./theme-toggle";
import { initializeThemeScript } from "./theme";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "devlog", template: "%s | devlog" },
  description: "AI와 프론트엔드로 실험하고, 만드는 것들에 대한 기록.",
};

const githubUrl = "https://github.com/psh9408p";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeThemeScript }} />
      </head>
      <body>
        <div className="theme-atmosphere" aria-hidden="true">
          <span /><span /><span /><span /><span />
        </div>
        <InputInteractions />
        <a className="skip-link" href="#main-content">본문으로 건너뛰기</a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link className="wordmark" href="/"><span aria-hidden="true">/</span> devlog</Link>
            <nav aria-label="주 메뉴" className="site-nav">
              <Link href="/articles">Articles</Link>
              <Link href="/articles?category=experiment">Experiments</Link>
              <Link href="/#projects">Projects</Link>
              <Link href="/#about">About</Link>
            </nav>
            <div className="header-actions">
              <a className="github-link" href={githubUrl}>GitHub <span aria-hidden="true">↗</span></a>
              <ThemeToggle />
            </div>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="shell footer-inner">
            <small>© devlog</small>
            <a href={githubUrl}>GitHub <span aria-hidden="true">↗</span></a>
          </div>
        </footer>
      </body>
    </html>
  );
}
