export type LearningBlock = {
  type: "paragraph" | "heading" | "table";
  text: string;
  rows?: string[][];
  sourceIds: string[];
};

export type LearningSection = {
  id: string;
  title: string;
  blocks: LearningBlock[];
  sourceIds: string[];
};

export type StudyQuestion = {
  prompt: string;
  answer: string;
  choices: string[];
  difficulty: "Foundation" | "Applied" | "Advanced";
  explanation: string;
};

export type CurriculumModule = {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  objectives: string[];
  revision: string[];
  applications: string[];
  commonMistakes: string[];
  glossary: { term: string; definition: string }[];
  sections: LearningSection[];
  questions: StudyQuestion[];
  sourceIds: string[];
};

export type CurriculumSource = {
  id: string;
  title: string;
  filename: string;
  url: string;
  moduleIds: string[];
  paragraphs: number;
  tables: number;
  bytes: number;
  sha256: string;
};

export type Curriculum = {
  modules: CurriculumModule[];
  sources: CurriculumSource[];
};
