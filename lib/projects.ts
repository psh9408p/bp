export type Project = {
  slug: string;
  title: string;
  description: string;
  overview: string;
  cover: string;
  coverAlt: string;
};

export const promptNotebook: Project = {
  slug: "prompt-notebook",
  title: "Prompt Notebook",
  description: "프롬프트와 응답을 버전별로 기록하고 비교하는 작업 공간.",
  overview: "같은 질문을 여러 방식으로 시험할 때, 어떤 입력에서 어떤 응답이 나왔는지 다시 찾기 위한 작업 화면입니다. 한 프롬프트의 버전을 모아두고 입력과 응답을 함께 비교하는 흐름을 보여줍니다.",
  cover: "/covers/prompt-notebook.png",
  coverAlt: "프롬프트와 응답을 버전별로 살펴보는 Prompt Notebook 화면 예시",
};

export const readingQueue: Project = {
  slug: "reading-queue",
  title: "Reading Queue",
  description: "읽을 기술 문서와 짧은 메모를 한곳에 모으는 북마크 도구.",
  overview: "나중에 읽으려고 저장한 기술 문서를 다시 찾기 위한 목록입니다. 문서마다 짧은 메모와 읽기 상태를 붙여, 다음에 읽을 글과 이미 읽은 글을 구분하는 흐름을 보여줍니다.",
  cover: "/covers/reading-queue.png",
  coverAlt: "기술 문서 목록과 읽기 상태를 정리한 Reading Queue 화면 예시",
};

export const projects = [promptNotebook, readingQueue];
