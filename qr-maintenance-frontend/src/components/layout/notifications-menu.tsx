"use client";

import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Loader2,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NOTIFICATION_TYPE_LABELS } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import {
  useMarquerNotificationLue,
  useMarquerToutesNotificationsLues,
  useNotifications,
} from "@/lib/hooks/use-notifications";
import type { NotificationApp, TypeNotification } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<TypeNotification, LucideIcon> = {
  nouvelle_panne: AlertTriangle,
  affectation: UserCheck,
  resolution: CheckCircle2,
  evenement_salle: CalendarClock,
};

const TYPE_COLORS: Record<TypeNotification, string> = {
  nouvelle_panne: "text-destructive",
  affectation: "text-primary",
  resolution: "text-emerald-600",
  evenement_salle: "text-muted-foreground",
};

/** Cloche de notifications : compteur de non-lues et accès à la panne/intervention liée. */
export function NotificationsMenu() {
  const router = useRouter();
  const { data = [], isLoading, isError } = useNotifications();
  const marquerLue = useMarquerNotificationLue();
  const marquerToutes = useMarquerToutesNotificationsLues();

  const nonLues = data.filter((notification) => !notification.lue).length;

  const ouvrir = (notification: NotificationApp) => {
    if (!notification.lue) marquerLue.mutate(notification.id);
    if (notification.interventionId) {
      router.push(`/interventions/${notification.interventionId}`);
    } else if (notification.panneId) {
      router.push(`/pannes/${notification.panneId}`);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={
            nonLues > 0
              ? `Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}`
              : "Notifications"
          }
        >
          <Bell className="size-5" aria-hidden="true" />
          {nonLues > 0 ? (
            <span
              className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold leading-none text-destructive-foreground"
              aria-hidden="true"
            >
              {nonLues > 9 ? "9+" : nonLues}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <DropdownMenuLabel className="p-0 text-sm">Notifications</DropdownMenuLabel>
          {nonLues > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              disabled={marquerToutes.isPending}
              onClick={() => marquerToutes.mutate()}
            >
              <CheckCheck className="mr-1 size-3.5" aria-hidden="true" />
              Tout lire
            </Button>
          ) : null}
        </div>
        <DropdownMenuSeparator className="my-0" />

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 px-3 py-8 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Chargement…
          </div>
        ) : isError ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            Impossible de charger les notifications.
          </p>
        ) : data.length === 0 ? (
          <div className="px-3 py-8 text-center text-sm text-muted-foreground">
            <Bell className="mx-auto mb-2 size-5" aria-hidden="true" />
            Aucune notification pour le moment.
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto p-1">
            {data.map((notification) => {
              const Icon = TYPE_ICONS[notification.type] ?? Bell;
              return (
                <DropdownMenuItem
                  key={notification.id}
                  onSelect={() => ouvrir(notification)}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 px-2 py-2.5",
                    !notification.lue && "bg-accent/60",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted",
                      TYPE_COLORS[notification.type],
                    )}
                    title={NOTIFICATION_TYPE_LABELS[notification.type]}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "truncate text-sm",
                          !notification.lue && "font-semibold",
                        )}
                      >
                        {notification.titre}
                      </span>
                      {!notification.lue ? (
                        <span
                          className="size-1.5 shrink-0 rounded-full bg-primary"
                          aria-label="Non lue"
                        />
                      ) : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
                      {notification.message}
                    </span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {formatRelative(notification.dateCreation)}
                    </span>
                  </span>
                </DropdownMenuItem>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
