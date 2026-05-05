import { createActor } from "@/backend";
import type {
  Assignment,
  Employee,
  EmployeeId,
  KitchenLayout,
  LayoutId,
  RestaurantId,
  Schedule,
  ScheduleId,
} from "@/backend";
import type {
  CreateRestaurantArgs,
  CreateScheduleArgs,
  Restaurant,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useListMyRestaurants() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Restaurant[]>({
    queryKey: ["restaurants"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyRestaurants();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetRestaurant(id: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Restaurant | null>({
    queryKey: ["restaurant", id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getRestaurant(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useListSchedules(restaurantId: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Schedule[]>({
    queryKey: ["schedules", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || !restaurantId) return [];
      return actor.listSchedules(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== null,
  });
}

export function useGetMyRole(restaurantId: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myRole", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || !restaurantId) return null;
      return actor.getMyRole(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== null,
  });
}

export function useCreateRestaurant() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: CreateRestaurantArgs) => {
      if (!actor) throw new Error("Not connected");
      return actor.createRestaurant(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    },
  });
}

export function useCreateSchedule() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: CreateScheduleArgs) => {
      if (!actor) throw new Error("Not connected");
      return actor.createSchedule(args);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["schedules", variables.restaurantId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    },
  });
}

// Schedule Builder hooks
export function useGetSchedule(scheduleId: ScheduleId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Schedule | null>({
    queryKey: ["schedule", scheduleId?.toString()],
    queryFn: async () => {
      if (!actor || !scheduleId) return null;
      return actor.getSchedule(scheduleId);
    },
    enabled: !!actor && !isFetching && scheduleId !== null,
  });
}

export function useGetLayout(layoutId: LayoutId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<KitchenLayout | null>({
    queryKey: ["layout", layoutId?.toString()],
    queryFn: async () => {
      if (!actor || !layoutId) return null;
      return actor.getLayout(layoutId);
    },
    enabled: !!actor && !isFetching && layoutId !== null,
  });
}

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

export function useUpdateAssignments() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      scheduleId,
      assignments,
    }: {
      scheduleId: ScheduleId;
      assignments: Assignment[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateAssignments(scheduleId, assignments);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["schedule", variables.scheduleId.toString()],
      });
    },
  });
}

export function usePublishSchedule() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (scheduleId: ScheduleId) => {
      if (!actor) throw new Error("Not connected");
      return actor.publishSchedule(scheduleId);
    },
    onSuccess: (_data, scheduleId) => {
      queryClient.invalidateQueries({
        queryKey: ["schedule", scheduleId.toString()],
      });
    },
  });
}

export function useGetAssignedEmployees(scheduleId: ScheduleId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Employee[]>({
    queryKey: ["assignedEmployees", scheduleId?.toString()],
    queryFn: async () => {
      if (!actor || !scheduleId) return [];
      return actor.getAssignedEmployees(scheduleId);
    },
    enabled: !!actor && !isFetching && scheduleId !== null,
  });
}

export function useListLayouts(restaurantId: RestaurantId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<KitchenLayout[]>({
    queryKey: ["layouts", restaurantId?.toString()],
    queryFn: async () => {
      if (!actor || !restaurantId) return [];
      return actor.listLayouts(restaurantId);
    },
    enabled: !!actor && !isFetching && restaurantId !== null,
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
