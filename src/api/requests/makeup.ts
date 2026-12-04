
import { apiGet, apiPost, apiPatch } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface Makeup {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  startingPrice: number | null;
  durationMinutes: number | null;
  images: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMakeupPayload {
  name: string;
  description?: string | null;
  startingPrice?: number | null;
  durationMinutes?: number | null;
  images?: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateMakeupPayload {
  name?: string;
  description?: string | null;
  startingPrice?: number | null;
  durationMinutes?: number | null;
  images?: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export const MAKEUP_KEY = ["admin-makeup"];

export const getMakeup = () =>
  apiGet<Makeup[]>("/api/admin/makeup");

export const getMakeupById = (id: string) =>
  apiGet<Makeup>(`/api/admin/makeup/${id}`);

export const createMakeup = (payload: CreateMakeupPayload) =>
  apiPost("/api/admin/makeup", payload);

export const updateMakeup = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateMakeupPayload;
}) => apiPatch(`/api/admin/makeup/${id}`, payload);

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const useMakeup = () =>
  useQuery({
    queryKey: MAKEUP_KEY,
    queryFn: getMakeup,
  });

export const useCreateMakeup = (options?: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMakeup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MAKEUP_KEY });
      toast.success("Makeup created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateMakeup = (options?: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMakeup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MAKEUP_KEY });
      toast.success("Makeup updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};
