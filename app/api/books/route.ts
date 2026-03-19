import { NextResponse } from "next/server";
import { BOOK_DEFINITIONS } from "@/lib/data/book-config";

export async function GET() {
  return NextResponse.json({
    books: BOOK_DEFINITIONS,
  });
}
