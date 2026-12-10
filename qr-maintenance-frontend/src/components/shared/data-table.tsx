"use client";

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  /** État vide personnalisé affiché quand aucune ligne ne correspond. */
  emptyState?: ReactNode;
  onRowClick?: (ligne: T) => void;
}

/** Tableau générique avec tri par colonne (clavier : bouton accessible). */
export function DataTable<T>({ columns, data, emptyState, onRowClick }: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable functions by design
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <>
    <div className="-mx-4 overflow-x-auto rounded-xl border px-4 sm:mx-0 sm:px-0">
      <Table className="min-w-[640px]">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const triable = header.column.getCanSort();
                const etatTri = header.column.getIsSorted();
                return (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {header.isPlaceholder ? null : triable ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn(
                          "inline-flex items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-ring",
                          "hover:text-foreground",
                        )}
                        aria-label={`Trier par ${typeof header.column.columnDef.header === "string" ? header.column.columnDef.header : "cette colonne"}`}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {etatTri === "asc" ? (
                          <ArrowUp className="size-3" aria-hidden="true" />
                        ) : etatTri === "desc" ? (
                          <ArrowDown className="size-3" aria-hidden="true" />
                        ) : (
                          <ArrowUpDown className="size-3 opacity-50" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((ligne) => (
              <TableRow
                key={ligne.id}
                className={cn(onRowClick && "cursor-pointer")}
                onClick={onRowClick ? () => onRowClick(ligne.original) : undefined}
              >
                {ligne.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-28 text-center text-muted-foreground">
                Aucun résultat pour ces critères de recherche.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
    <p className="mt-2 text-xs text-muted-foreground sm:hidden">
      Faites glisser le tableau pour voir toutes les colonnes.
    </p>
    </>
  );
}
