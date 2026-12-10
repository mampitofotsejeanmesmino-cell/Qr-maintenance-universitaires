import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  affecterPanne,
  createPanne,
  getPanne,
  listPannes,
  updateStatutPanne,
  type PanneInput,
  type PanneListParams,
} from "../api/pannes";
import type { StatutPanne } from "../types";
import { queryKeys } from "../query-keys";

export function usePannes(params?: PanneListParams) {
  return useQuery({
    queryKey: queryKeys.pannes(params),
    queryFn: () => listPannes(params),
    placeholderData: keepPreviousData,
  });
}

export function usePanne(id: number) {
  return useQuery({
    queryKey: queryKeys.panne(id),
    queryFn: () => getPanne(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreatePanne() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PanneInput) => createPanne(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success("Votre panne a été signalée avec succès. Le service de maintenance a été informé.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de déclarer la panne."),
  });
}

export function useUpdateStatutPanne() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, statut }: { id: number; statut: StatutPanne }) =>
      updateStatutPanne(id, statut),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success("Statut de la panne mis à jour.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de changer le statut."),
  });
}

export function useAffecterPanne() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, technicienId }: { id: number; technicienId: number }) =>
      affecterPanne(id, technicienId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      queryClient.invalidateQueries({ queryKey: ["interventions"] });
      toast.success("Demande affectée : la panne passe au statut « Affectée » et l'intervention est confiée au technicien.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d'affecter la panne."),
  });
}
