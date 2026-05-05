import { createActor } from "@/backend";
import type {
  CreateEmployeeArgs,
  Employee,
  EmployeeId,
  RestaurantId,
  UpdateEmployeeArgs,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useListEmployees(restaurantId: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Employee[]>({
    queryKey: ["employees", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || !restaurantId) return [];
      return actor.listEmployees(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== null,
  });
}

export function useCreateEmployee() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: CreateEmployeeArgs) => {
      if (!actor) throw new Error("Not connected");
      return actor.createEmployee(args);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["employees", variables.restaurantId.toString()],
      });
    },
  });
}

export function useUpdateEmployee() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: UpdateEmployeeArgs) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateEmployee(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useDeleteEmployee() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: EmployeeId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteEmployee(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}
