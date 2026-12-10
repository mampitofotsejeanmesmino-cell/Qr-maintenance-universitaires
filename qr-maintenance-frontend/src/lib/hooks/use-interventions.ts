import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createIntervention,
  getIntervention,
  listInterventions,
  updateIntervention,
  type InterventionInput,
  type InterventionListParams,
} from "../api/interventions";
import type { Intervention, StatutIntervention } from "../types";
import { queryKeys } from "../query-keys";

export function useInterventions(params?: InterventionListParams) {
  return useQuery({
    queryKey: queryKeys.interventions(params),
    queryFn: () => listInterventions(params),
    placeholderData: keepPreviousData,
    // Les affectations faites par l'admin ou le responsable doivent apparaître
    // chez le technicien même si sa page était déjà ouverte.
    staleTime: 10_000,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });
}

export function useIntervention(id: number) {
  return useQuery({
    queryKey: queryKeys.intervention(id),
    queryFn: () => getIntervention(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateIntervention() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InterventionInput) => createIntervention(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interventions"] });
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      toast.success("Intervention planifiée avec succès.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de créer l'intervention."),
  });
}

export function useUpdateIntervention() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<Intervention> }) =>
      updateIntervention(id, input),
    onSuccess: (_data, variables) => {
      const terminee = variables.input.statut === "terminee";
      queryClient.invalidateQueries({ queryKey: ["interventions"] });
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success(
        terminee
          ? "Intervention clôturée. L'équipement est de nouveau signalé comme fonctionnel."
          : "Intervention mise à jour.",
      );
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de mettre à jour l'intervention."),
  });
}

/** Change uniquement le statut (raccourci des boutons d'avancement). */
export function useChangerStatutIntervention() {
  const update = useUpdateIntervention();
  return {
    ...update,
    changerStatut: (id: number, statut: StatutIntervention) =>
      update.mutate({ id, input: { statut } }),
  };
}
