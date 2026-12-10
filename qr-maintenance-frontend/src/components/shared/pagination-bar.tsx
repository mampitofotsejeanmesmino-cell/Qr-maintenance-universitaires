"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  count: number;
  onPageChange: (page: number) => void;
}

/** Pagination clavier accessible (précédent / suivant + position). */
export function PaginationBar({ page, pageSize, count, onPageChange }: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  if (totalPages <= 1) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {count} résultat{count > 1 ? "s" : ""}
      </p>
    );
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="text-sm text-muted-foreground" role="status">
        Page {page} sur {totalPages} — {count} résultat{count > 1 ? "s" : ""}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="mr-1 size-4" aria-hidden="true" />
          Précédent
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Suivant
          <ChevronRight className="ml-1 size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
