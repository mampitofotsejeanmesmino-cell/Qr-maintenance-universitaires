import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getStatistiques } from "../api/statistiques";
import {
  createUtilisateur,
  listTechniciens,
  listUtilisateurs,
  renvoyerInvitation,
  toggleUtilisateur,
  updateUtilisateur,
  type UtilisateurInput,
  type UtilisateurListParams,
} from "../api/utilisateurs";
import { queryKeys } from "../query-keys";

export function useUtilisateurs(params?: UtilisateurListParams) {
  return useQuery({
    queryKey: queryKeys.utilisateurs(params),
    queryFn: () => listUtilisateurs(params),
    placeholderData: keepPreviousData,
  });
}

export function useTechniciens() {
  return useQuery({ queryKey: queryKeys.techniciens, queryFn: listTechniciens });
}

export function useStatistiques() {
  return useQuery({ queryKey: queryKeys.statistiques, queryFn: getStatistiques });
}

export function useCreateUtilisateur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UtilisateurInput) => createUtilisateur(input),
    onSuccess: (_utilisateur, variables) => {
      qc.invalidateQueries({ queryKey: ["utilisateurs"] });
      toast.success(
        variables.envoyerInvitation
          ? "Compte créé et invitation envoyée par e-mail."
          : "Utilisateur créé avec succès.",
      );
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de créer l'utilisateur."),
  });
}

export function useUpdateUtilisateur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<UtilisateurInput> }) =>
      updateUtilisateur(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["utilisateurs"] });
      toast.success("Utilisateur mis à jour.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de mettre à jour l'utilisateur."),
  });
}

export function useRenvoyerInvitation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => renvoyerInvitation(id),
    onSuccess: (resultat) => {
      qc.invalidateQueries({ queryKey: ["utilisateurs"] });
      toast.success(resultat.message || "Invitation envoyée.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible d'envoyer l'invitation."),
  });
}

export function useToggleUtilisateur() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => toggleUtilisateur(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["utilisateurs"] });
      toast.success("Statut du compte modifié.");
    },
    onError: (e: Error) => toast.error(e.message || "Impossible de modifier le compte."),
  });
}
