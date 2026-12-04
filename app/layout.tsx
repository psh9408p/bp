import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { InputInteractions } from "./input-interactions";
import { PageEntrance } from "./page-entrance";
import { SiteFooter } from "./site-footer";
import { ThemeToggle } from "./theme-toggle";
import { initializeThemeScript } from "./theme";
import "./globals.css";

const brandIcon = "/impsh.png";

export const metadata: Metadata = {
  title: { default: "impsh", template: "%s | impsh" },
  description: "AI와 프론트엔드 기술 블로그",
  icons: { icon: { url: brandIcon, type: "image/png" } },
};

const githubUrl = "https://github.com/psh9408p";

export default function RootLayout({ children }: LayoutProps<"/">) {
  const footerContent = (
    <div className="shell footer-inner">
      <small data-cover-text>© impsh</small>
      <a href={githubUrl} data-cover-text>GitHub <span aria-hidden="true">↗</span></a>
    </div>
  );

  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeThemeScript }} />
      </head>
      <body>
        <InputInteractions />
        <Suspense fallback={null}><PageEntrance /></Suspense>
        <a className="skip-link" href="#main-content">본문으로 건너뛰기</a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link className="wordmark" href="/">
              <Image className="brand-character" src={brandIcon} width={36} height={36} alt="" unoptimized />
              impsh
            </Link>
            <ThemeToggle />
          </div>
        </header>
        {children}
        <Suspense fallback={<footer className="site-footer">{footerContent}</footer>}>
          <SiteFooter>{footerContent}</SiteFooter>
        </Suspense>
      </body>
    </html>
  );
}
