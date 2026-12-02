This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Install the dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## 글 미리보기

`content/articles/`에 Markdown 파일을 추가하면 파일명이 글 주소가 됩니다. `title`, `description`, `date`(YYYY-MM-DD), `tags`를 frontmatter에 적고 아래에 본문을 작성합니다. `category`는 `ai`, `frontend`, `experiment`, `note` 중 하나이며 기본값은 `note`입니다. `preview: true`는 화면에 `샘플`을 표시합니다. 빌드 시점의 한국 날짜를 기준으로 `draft: true`와 미래 날짜의 글은 공개 목록 및 상세에서 제외됩니다.

YAML과 Zod로 frontmatter를 읽고 검증하며, React Markdown으로 HTML 입력을 제외한 본문을 렌더링합니다. 한글 글꼴은 Pretendard 패키지에서 직접 제공합니다. 콘텐츠 테스트는 `pnpm test`로 실행합니다.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
