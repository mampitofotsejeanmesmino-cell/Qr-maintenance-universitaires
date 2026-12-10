"use client";

import { LogOut, Menu, ScanLine, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS } from "@/lib/constants";

interface HeaderProps {
  /** Ouvre le tiroir de navigation sur mobile. */
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const initials = user
    ? `${(user.prenom ?? '').charAt(0)}${(user.nom ?? '').charAt(0)}`.toUpperCase() || '?'
    : "?";

  const seDeconnecter = () => {
    logout();
    toast.info("Vous êtes déconnecté. À bientôt !");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Ouvrir le menu de navigation"
      >
        <Menu className="size-5" aria-hidden="true" />
      </Button>

      <p className="hidden text-sm text-muted-foreground md:block">
        Espace de gestion de la maintenance universitaire
      </p>

      <div className="ml-auto flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" asChild className="hidden sm:flex">
          <Link href="/scan">
            <ScanLine className="mr-2 size-4" aria-hidden="true" />
            Scanner
          </Link>
        </Button>

        <NotificationsMenu />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="gap-2 px-2"
              aria-label="Ouvrir le menu du compte"
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm font-medium md:inline">
                {user ? `${user.prenom} ${user.nom}` : "Compte"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <p className="truncate font-medium">{user?.email}</p>
              <p className="text-xs font-normal text-muted-foreground">
                {user ? ROLE_LABELS[user.role] : ""}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profil">
                <UserRound className="mr-2 size-4" aria-hidden="true" />
                Profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/parametres">
                <Settings className="mr-2 size-4" aria-hidden="true" />
                Paramètres
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={seDeconnecter}>
              <LogOut className="mr-2 size-4" aria-hidden="true" />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
