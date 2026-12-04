
import { apiGet, apiPost, apiPatch } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Types

export interface StudioAvailabilitySlot {
  id: string;
  startTime: string;
  endTime: string;
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudioAvailabilityDate {
  id: string;
  date: string;
  isOpen: boolean;
  notes: string | null;
  slots: StudioAvailabilitySlot[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAvailabilitySlotPayload {
  startTime: string;
  endTime: string;
  isOpen?: boolean;
}

export interface CreateStudioAvailabilityPayload {
  date: string;
  isOpen?: boolean;
  notes?: string | null;
  slots: CreateAvailabilitySlotPayload[];
}

export type BulkCreateStudioAvailabilityPayload =
  | {
      dates: string[];
      notes?: string | null;
      slots: CreateAvailabilitySlotPayload[];
    }
  | {
      startDate: string;
      endDate: string;
      weekdays?: number[];
      notes?: string | null;
      slots: CreateAvailabilitySlotPayload[];
    };

export interface BulkCreateStudioAvailabilityResponse {
  createdDates: number;
  skippedDates: number;
  createdSlots: number;
}

export interface UpdateStudioAvailabilityDatePayload {
  date?: string;
  isOpen?: boolean;
  notes?: string | null;
}

export interface UpdateStudioAvailabilitySlotPayload {
  startTime?: string;
  endTime?: string;
  isOpen?: boolean;
}

export interface StudioAvailabilityFilters {
  from?: string;
  to?: string;
  isOpen?: boolean;
}

// API Functions

export const getStudioAvailability = (filters?: StudioAvailabilityFilters) => {
  const params = new URLSearchParams();

  if (filters?.from) params.set("from", filters.from);
  if (filters?.to) params.set("to", filters.to);
  if (filters?.isOpen !== undefined) {
    params.set("isOpen", String(filters.isOpen));
  }

  const query = params.toString();

  return apiGet<StudioAvailabilityDate[]>(
    `/api/admin/studio/availability${query ? `?${query}` : ""}`,
  );
};

export const createStudioAvailability = (
  payload: CreateStudioAvailabilityPayload,
) => {
  return apiPost("/api/admin/studio/availability/dates", payload);
};

export const bulkCreateStudioAvailability = (
  payload: BulkCreateStudioAvailabilityPayload,
) => {
  return apiPost("/api/admin/studio/availability/bulk", payload);
};

export const updateStudioAvailabilityDate = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioAvailabilityDatePayload;
}) => {
  return apiPatch(`/api/admin/studio/availability/dates/${id}`, payload);
};

export const createStudioAvailabilitySlot = ({
  id,
  payload,
}: {
  id: string;
  payload: CreateAvailabilitySlotPayload;
}) => {
  return apiPost(
    `/api/admin/studio/availability/dates/${id}/slots`,
    payload,
  );
};

export const updateStudioAvailabilitySlot = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioAvailabilitySlotPayload;
}) => {
  return apiPatch(`/api/admin/studio/availability/slots/${id}`, payload);
};

// Query Keys

export const STUDIO_AVAILABILITY_KEY = ["admin-studio-availability"];

// Helpers

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

const invalidateAvailability = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: STUDIO_AVAILABILITY_KEY });
};

// React Query Hooks

export const useStudioAvailability = (
  filters?: StudioAvailabilityFilters,
) => {
  return useQuery({
    queryKey: [...STUDIO_AVAILABILITY_KEY, filters],
    queryFn: () => getStudioAvailability(filters),
  });
};

export const useCreateStudioAvailability = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioAvailability,
    onSuccess: () => {
      invalidateAvailability(queryClient);
      toast.success("Availability date created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useBulkCreateStudioAvailability = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkCreateStudioAvailability,
    onSuccess: () => {
      invalidateAvailability(queryClient);
      toast.success("Availability dates created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioAvailabilityDate = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioAvailabilityDate,
    onSuccess: () => {
      invalidateAvailability(queryClient);
      toast.success("Availability updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useCreateStudioAvailabilitySlot = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioAvailabilitySlot,
    onSuccess: () => {
      invalidateAvailability(queryClient);
      toast.success("Time slot added");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioAvailabilitySlot = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioAvailabilitySlot,
    onSuccess: () => {
      invalidateAvailability(queryClient);
      toast.success("Time slot updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};
