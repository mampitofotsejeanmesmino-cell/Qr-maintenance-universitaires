import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createEquipement,
  deleteEquipement,
  getEquipement,
  getHistorique,
  listEquipements,
  updateEquipement,
  type EquipementInput,
  type EquipementListParams,
} from "../api/equipements";
import { queryKeys } from "../query-keys";

export function useEquipements(params?: EquipementListParams) {
  return useQuery({
    queryKey: queryKeys.equipements(params),
    queryFn: () => listEquipements(params),
    placeholderData: keepPreviousData,
  });
}

export function useEquipement(id: number) {
  return useQuery({
    queryKey: queryKeys.equipement(id),
    queryFn: () => getEquipement(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useHistorique(id: number) {
  return useQuery({
    queryKey: queryKeys.historique(id),
    queryFn: () => getHistorique(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateEquipement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EquipementInput) => createEquipement(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success("Équipement enregistré avec succès.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d'enregistrer l'équipement."),
  });
}

export function useUpdateEquipement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: EquipementInput }) =>
      updateEquipement(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.equipement(variables.id) });
      toast.success("Équipement mis à jour avec succès.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de mettre à jour l'équipement."),
  });
}

export function useDeleteEquipement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteEquipement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success("Équipement supprimé.");
    },
    onError: (error: Error) => toast.error(error.message || "Impossible de supprimer l'équipement."),
  });
}
