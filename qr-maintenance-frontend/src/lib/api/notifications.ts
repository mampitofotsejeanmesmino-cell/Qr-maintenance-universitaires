/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NotificationApp, Paginated } from "../types";
import { get, post } from "./client";
import { endpoints } from "./config";
import { withFallback } from "./request";
import { notificationFromBackend } from "./mappers";

/** Liste les notifications de l'utilisateur connecté (les plus récentes d'abord). */
export async function listNotifications(): Promise<NotificationApp[]> {
  return withFallback(
    // Le mode démo ne simule pas de notifications : la cloche reste vide.
    () => [],
    async () => {
      const response = await get<Paginated<any>>(endpoints.notifications);
      return (response.results ?? []).map((raw) => notificationFromBackend(raw));
    },
    "listNotifications",
  );
}

/** Marque une notification comme lue. */
export async function marquerNotificationLue(id: number): Promise<void> {
  return withFallback<void>(
    () => undefined,
    async () => {
      await post(`${endpoints.notifications}${id}/lire/`);
    },
    "marquerNotificationLue",
  );
}

/** Marque toutes les notifications de l'utilisateur comme lues. */
export async function marquerToutesNotificationsLues(): Promise<void> {
  return withFallback<void>(
    () => undefined,
    async () => {
      await post(`${endpoints.notifications}tout_lire/`);
    },
    "marquerToutesNotificationsLues",
  );
}
