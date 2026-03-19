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
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Load words failed",
      },
      { status: 500 },
    );
  }
}
