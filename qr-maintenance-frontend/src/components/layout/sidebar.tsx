"use client";

import { LogOut, QrCode, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SidebarProps {
  /** Ferme le tiroir mobile après navigation. */
  onNavigate?: () => void;
}

/** Navigation verticale par rôle : un item = une permission vérifiée. */
export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, can } = useAuth();
  const items = NAV_ITEMS.filter((item) => can(item.permission));

  const seDeconnecter = () => {
    logout();
    toast.info("Vous êtes déconnecté. À bientôt !");
    router.replace("/login");
  };

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-lg px-2 py-1 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <QrCode className="size-5" aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-semibold">QR-Maintenance</span>
          <span className="block text-xs text-muted-foreground">Universitaire</span>
        </span>
      </Link>

      <ScrollArea className="min-h-0 flex-1 -mx-2">
        <nav aria-label="Navigation principale" className="space-y-1 px-2">
          {items.map((item) => {
            const actif =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-ring",
                  actif
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {user ? (
        <div className="rounded-lg border bg-muted/40 p-3">
          <div className="flex items-center gap-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              {`${(user.prenom ?? '').charAt(0)}${(user.nom ?? '').charAt(0)}`.toUpperCase() || '?'}
        
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {user.prenom} {user.nom}
              </p>
              <p className="truncate text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Button type="button" variant="outline" size="sm" className="flex-1" asChild>
              <Link href="/profil" onClick={onNavigate}>
                <UserRound className="mr-1.5 size-4" aria-hidden="true" />
                Profil
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={seDeconnecter}
              aria-label="Se déconnecter"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
