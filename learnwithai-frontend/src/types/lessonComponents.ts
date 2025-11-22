export interface TextBlock {
  type: "text";
  text: string;
}

export interface Heading {
  type: "heading";
  level: 1 | 2 | 3 | 4;
  text: string;
}

export interface Quote {
  type: "quote";
  text: string;
  author?: string;
}

export interface CodeBlock {
  type: "code";
  language: string;
  code: string;
}

export interface Image {
  type: "image";
  url: string;
  caption?: string;
}

export interface Video {
  type: "video";
  url: string;
}

export interface Audio {
  type: "audio";
  url: string;
}

export interface ListBlock {
  type: "list";
  ordered: boolean;
  items: string[];
}

export interface Table {
  type: "table";
  headers: string[];
  rows: string[][];
}

export interface AlertBlock {
  type: "alert";
  variant: "info" | "warning" | "error" | "success";
  text: string;
}

export interface Divider {
  type: "divider";
}

export interface QuestionMCQ {
  type: "question_mcq";
  prompt: string;
  options: string[];
  correct_index: number;
}

export interface QuestionTrueFalse {
  type: "question_truefalse";
  prompt: string;
  correct: boolean;
}

export interface QuestionOpen {
  type: "question_open";
  prompt: string;
  expected_keywords: string[];
}

export interface InputText {
  type: "input_text";
  placeholder?: string;
}

export interface InputNumber {
  type: "input_number";
  min?: number;
  max?: number;
}

export interface InputCode {
  type: "input_code";
  language: string;
}

export interface Exercise {
  type: "exercise";
  prompt: string;
}

export interface Example {
  type: "example";
  text: string;
}

export interface Stepper {
  type: "stepper";
  steps: { title: string; text: string }[];
}

export interface Link {
  type: "link";
  url: string;
  text: string;
}

export interface Embed {
  type: "embed";
  provider: "youtube" | "vimeo" | "maps" | "custom";
  url: string;
}

export type LessonComponent =
  | TextBlock
  | Heading
  | Quote
  | CodeBlock
  | Image
  | Video
  | Audio
  | ListBlock
  | Table
  | AlertBlock
  | Divider
  | QuestionMCQ
  | QuestionTrueFalse
  | QuestionOpen
  | InputText
  | InputNumber
  | InputCode
  | Exercise
  | Example
  | Stepper
  | Link
  | Embed;