"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titre: string;
  description: string;
  libelleConfirmer?: string;
  enCours?: boolean;
  destructif?: boolean;
  onConfirmer: () => void;
  children?: ReactNode;
}

/** Confirmation d'action destructive — fermable avec Échap (composant Dialog). */
export function ConfirmDialog({
  open,
  onOpenChange,
  titre,
  description,
  libelleConfirmer = "Confirmer",
  enCours = false,
  destructif = false,
  onConfirmer,
  children,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            type="button"
            variant={destructif ? "destructive" : "default"}
            onClick={onConfirmer}
            disabled={enCours}
          >
            {enCours ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : null}
            {libelleConfirmer}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
