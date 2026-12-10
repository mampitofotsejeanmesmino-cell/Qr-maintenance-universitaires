import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCategorie,
  createSalle,
  deleteCategorie,
  deleteSalle,
  listCategories,
  listSalles,
  updateCategorie,
  updateSalle,
  type CategorieInput,
  type SalleInput,
} from "../api/referentiels";
import { queryKeys } from "../query-keys";

export function useSalles(search?: string) {
  return useQuery({
    queryKey: queryKeys.salles(search),
    queryFn: () => listSalles(search),
  });
}

export function useCategories(search?: string) {
  return useQuery({
    queryKey: queryKeys.categories(search),
    queryFn: () => listCategories(search),
  });
}

export function useCreateSalle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SalleInput) => createSalle(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["salles"] });
      qc.invalidateQueries({ queryKey: ["equipements"] });
      toast.success("Salle créée avec succès.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de créer la salle."),
  });
}

export function useUpdateSalle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: SalleInput }) => updateSalle(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["salles"] });
      qc.invalidateQueries({ queryKey: ["equipements"] });
      toast.success("Salle mise à jour.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de mettre à jour la salle."),
  });
}

export function useDeleteSalle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteSalle(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["salles"] });
      toast.success("Salle supprimée.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de supprimer la salle."),
  });
}

export function useCreateCategorie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CategorieInput) => createCategorie(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      qc.invalidateQueries({ queryKey: ["equipements"] });
      toast.success("Catégorie créée avec succès.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de créer la catégorie."),
  });
}

export function useUpdateCategorie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CategorieInput }) => updateCategorie(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      qc.invalidateQueries({ queryKey: ["equipements"] });
      toast.success("Catégorie mise à jour.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de mettre à jour la catégorie."),
  });
}

export function useDeleteCategorie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCategorie(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Catégorie supprimée.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de supprimer la catégorie."),
  });
}
