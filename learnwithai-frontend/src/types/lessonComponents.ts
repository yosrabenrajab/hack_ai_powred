// Define all the component interfaces you provided
export interface TextBlock {
  type: "text";
  text: string;
}

export interface Heading {
  type: "heading";
  level: 1 | 2 | 3 | 4;
  text: string;
}

export interface CodeBlock {
  type: "code";
  language: string;
  code: string;
}

export interface ListBlock {
  type: "list";
  ordered: boolean;
  items: string[];
}

export interface AlertBlock {
  type: "alert";
  text: string;
}




// ... Add other interfaces like Quote, List, Alert etc.

// A union type for any possible component
export type LessonComponent = TextBlock | Heading | CodeBlock | ListBlock | AlertBlock; // Add other types here