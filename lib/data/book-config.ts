import type { BookDefinition, CoreBookId } from "@/lib/types/books";

const GITHUB_RAW_BASE =
  "https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json_original/json-full";

export const BOOK_DEFINITIONS: BookDefinition[] = [
  {
    id: "middle-school",
    label: "初中",
    description: "外研社初中词库（含例句、词组、音标）",
    sourceFiles: ["WaiYanSheChuZhong_1.json"],
  },
  {
    id: "high-school",
    label: "高中",
    description: "北师大高中词库（含例句、词组、音标）",
    sourceFiles: ["BeiShiGaoZhong_1.json"],
  },
  {
    id: "cet4",
    label: "四级",
    description: "CET4 乱序词库（含例句、词组、音标）",
    sourceFiles: ["CET4luan_1.json"],
  },
  {
    id: "cet6",
    label: "六级",
    description: "CET6 乱序词库（含例句、词组、音标）",
    sourceFiles: ["CET6luan_1.json"],
  },
  {
    id: "postgraduate",
    label: "考研",
    description: "考研乱序词库（含例句、词组、音标）",
    sourceFiles: ["KaoYanluan_1.json"],
  },
  {
    id: "toefl",
    label: "托福",
    description: "TOEFL 词库（含例句、词组、音标）",
    sourceFiles: ["TOEFL_3.json"],
  },
  {
    id: "sat",
    label: "SAT",
    description: "SAT 词库（含例句、词组、音标）",
    sourceFiles: ["SAT_3.json"],
  },
];

export function getBookDefinition(bookId: CoreBookId): BookDefinition {
  const hit = BOOK_DEFINITIONS.find((item) => item.id === bookId);
  if (!hit) {
    throw new Error(`Unsupported bookId: ${bookId}`);
  }
  return hit;
}

export function toRawFileUrl(fileName: string): string {
  return `${GITHUB_RAW_BASE}/${fileName}`;
}
