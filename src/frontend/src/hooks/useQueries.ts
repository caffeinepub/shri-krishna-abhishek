import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type OfferingCount, OfferingType } from "../backend.d";
import { useActor } from "./useActor";

// ─── Query: Total offering count ───────────────────────────
export function useTotalCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["totalCount"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTotalCount();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ─── Query: All offering counts ────────────────────────────
export function useAllOfferingCounts() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<OfferingCount>>({
    queryKey: ["offeringCounts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOfferingCounts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

// ─── Query: Recent prayers ─────────────────────────────────
export function useRecentPrayers() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<string>>({
    queryKey: ["recentPrayers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentPrayers();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15_000,
  });
}

// ─── Mutation: Make offering ───────────────────────────────
export function useMakeOffering() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (offering: OfferingType) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.makeOffering(offering);
    },
    onSuccess: () => {
      // Refresh counts after successful offering
      queryClient.invalidateQueries({ queryKey: ["offeringCounts"] });
      queryClient.invalidateQueries({ queryKey: ["totalCount"] });
    },
  });
}

// ─── Mutation: Submit prayer ───────────────────────────────
export function useSubmitPrayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (prayer: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.submitPrayer(prayer);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recentPrayers"] });
    },
  });
}

export { OfferingType };
