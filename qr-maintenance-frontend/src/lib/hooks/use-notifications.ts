import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listNotifications,
  marquerNotificationLue,
  marquerToutesNotificationsLues,
} from "../api/notifications";
import { queryKeys } from "../query-keys";

/**
 * Notifications de l'utilisateur connecté.
 * Un rafraîchissement périodique fait apparaître les nouvelles affectations ou
 * résolutions sans que l'utilisateur ait à recharger la page.
 */
export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: listNotifications,
    enabled,
    staleTime: 20_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useMarquerNotificationLue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => marquerNotificationLue(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useMarquerToutesNotificationsLues() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => marquerToutesNotificationsLues(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
      toast.success("Toutes les notifications sont marquées comme lues.");
    },
    onError: (error: Error) =>
      toast.error(error.message || "Impossible de marquer les notifications comme lues."),
  });
}
