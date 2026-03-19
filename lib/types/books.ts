export type CoreBookId =
  | "middle-school"
  | "high-school"
  | "cet4"
  | "cet6"
  | "postgraduate"
  | "toefl"
  | "sat";

export type BookId = CoreBookId | "notebook-review";

export interface BookDefinition {
  id: CoreBookId;
  label: string;
  description: string;
  sourceFiles: string[];
}
