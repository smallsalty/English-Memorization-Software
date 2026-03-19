"use client";

import type { BookDefinition, CoreBookId } from "@/lib/types/books";

interface BookSelectorProps {
  books: BookDefinition[];
  selectedBookId?: string;
  onSelect: (bookId: CoreBookId) => void;
}

export function BookSelector({ books, selectedBookId, onSelect }: BookSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => {
        const active = book.id === selectedBookId;
        return (
          <button
            key={book.id}
            type="button"
            onClick={() => onSelect(book.id)}
            className={`card text-left transition hover:border-blue-400 ${
              active ? "border-primary ring-2 ring-blue-200" : ""
            }`}
          >
            <div className="text-lg font-semibold">{book.label}</div>
            <p className="mt-1 text-sm text-muted">{book.description}</p>
          </button>
        );
      })}
    </div>
  );
}
