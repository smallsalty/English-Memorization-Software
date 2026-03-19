import { NextResponse } from "next/server";
import { loadVocabularyByBook } from "@/lib/data/loaders/vocabulary-loader";
import type { CoreBookId } from "@/lib/types/books";

const SUPPORTED_BOOK_IDS: CoreBookId[] = [
  "middle-school",
  "high-school",
  "cet4",
  "cet6",
  "postgraduate",
  "toefl",
  "sat",
];

function isCoreBookId(value: string): value is CoreBookId {
  return SUPPORTED_BOOK_IDS.includes(value as CoreBookId);
}

export async function GET(_: Request, ctx: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await ctx.params;

  if (!isCoreBookId(bookId)) {
    return NextResponse.json({ message: "Invalid bookId" }, { status: 400 });
  }

  try {
    const words = await loadVocabularyByBook(bookId);
    return NextResponse.json({ words });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Load words failed";
    if (message.startsWith("LOCAL_VOCAB_MISSING:")) {
      return NextResponse.json(
        {
          code: "LOCAL_VOCAB_MISSING",
          message: `本地词库缺失：${bookId}`,
        },
        { status: 500 },
      );
    }
    if (message.startsWith("LOCAL_VOCAB_CORRUPT:")) {
      return NextResponse.json(
        {
          code: "LOCAL_VOCAB_CORRUPT",
          message: `本地词库文件损坏：${bookId}`,
        },
        { status: 500 },
      );
    }
    return NextResponse.json(
      {
        message,
      },
      { status: 500 },
    );
  }
}
