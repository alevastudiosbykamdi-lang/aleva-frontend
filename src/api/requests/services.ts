
import { apiGet, apiPost, apiPatch } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface StudioServiceMood {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  additionalPrice: number | null;
}

export interface ServiceMoodPayload {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  additionalPrice: number | null;
}

export interface StudioService {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  tagline: string | null;
  startingPrice: number | null;
  durationMinutes: number | null;
  estimatedPhotoCount: number | null;
  coverImageUrl: string | null;
  coverImagePublicId: string | null;
  metadata: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
  moods: StudioServiceMood[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudioServicePayload {
  name: string;
  slug: string;
  description?: string | null;
  tagline?: string | null;
  startingPrice?: number | null;
  durationMinutes?: number | null;
  estimatedPhotoCount?: number | null;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  metadata?: Record<string, unknown>;
  isActive?: boolean;
  sortOrder?: number;
  moods?: ServiceMoodPayload[];
}

export interface UpdateStudioServicePayload {
  name?: string;
  slug?: string;
  description?: string | null;
  tagline?: string | null;
  startingPrice?: number | null;
  durationMinutes?: number | null;
  estimatedPhotoCount?: number | null;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  metadata?: Record<string, unknown>;
  isActive?: boolean;
  sortOrder?: number;
  moods?: ServiceMoodPayload[];
}

export const getStudioServices = () => {
  return apiGet<StudioService[]>("/api/admin/studio/services");
};

export const createStudioService = (payload: CreateStudioServicePayload) => {
  return apiPost("/api/admin/studio/services", payload);
};
export const getStudioService = (id: string) => {
  return apiGet<StudioService>(`/api/admin/studio/services/${id}`);
};

export const useStudioService = (id: string) => {
  return useQuery({
    queryKey: [...STUDIO_SERVICES_KEY, id],
    queryFn: () => getStudioService(id),
    enabled: !!id,
  });
};
export const updateStudioService = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioServicePayload;
}) => {
  return apiPatch(`/api/admin/studio/services/${id}`, payload);
};

export const STUDIO_SERVICES_KEY = ["admin-studio-services"];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const useStudioServices = () => {
  return useQuery({
    queryKey: STUDIO_SERVICES_KEY,
    queryFn: getStudioServices,
  });
};

export const useCreateStudioService = (options?: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDIO_SERVICES_KEY });
      toast.success("Service created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioService = (options?: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDIO_SERVICES_KEY });
      toast.success("Service updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};
