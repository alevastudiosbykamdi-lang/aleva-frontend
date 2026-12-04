
import { apiGet, apiPost } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type StudioGalleryStatus = "draft" | "available" | "archived";

export interface StudioBookingGallerySummary {
  id: string;
  bookingId: string;
  status: StudioGalleryStatus;
  selectionSubmittedAt: string | null;
  title: string | null;
  customer: {
    id: string;
    fullName: string;
    email: string;
  };
  service: {
    id: string;
    name: string;
  } | null;
  bookingDate: string;
  createdAt: string;
  updatedAt: string;
  originalPhotoCount: number;
  editedPhotoCount: number;
}

export interface StudioGalleryPhoto {
  id: string;
  imageUrl: string;
  imagePublicId: string;
  caption: string | null;
  sortOrder: number;
  isSelected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudioGalleryEdit {
  id: string;
  originalPhotoId: string | null;
  imageUrl: string;
  imagePublicId: string;
  caption: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AddStudioGalleryEditPayload {
  imageUrl: string;
  imagePublicId: string;
  originalPhotoId: string;
  caption?: string | null;
}

export interface StudioBookingGallery extends StudioBookingGallerySummary {
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  service: {
    id: string;
    name: string;
    slug: string;
  } | null;
  bookingTime: {
    startTime: string;
    endTime: string;
  };
  originalPhotos: StudioGalleryPhoto[];
  editedPhotos: StudioGalleryEdit[];
}

export interface CreateStudioGalleryPayload {
  bookingId: string;
  title?: string | null;
}

export interface AddStudioGalleryPhotosPayload {
  photos: Array<{
    imageUrl: string;
    imagePublicId: string;
    caption?: string | null;
    sortOrder?: number;
  }>;
}

export const STUDIO_GALLERIES_KEY = ["admin-studio-galleries"];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const getStudioGalleryByBookingId = async (bookingId: string) => {
  const params = new URLSearchParams({ bookingId });

  const galleries = await apiGet<StudioBookingGallerySummary[]>(
    `/api/admin/studio/galleries?${params.toString()}`,
  );

  if (!galleries.length) return null;

  return apiGet<StudioBookingGallery>(
    `/api/admin/studio/galleries/${galleries[0].id}`,
  );
};

export const createStudioGallery = (payload: CreateStudioGalleryPayload) =>
  apiPost<StudioBookingGallery>("/api/admin/studio/galleries", payload);

export const addStudioGalleryPhotos = (
  galleryId: string,
  payload: AddStudioGalleryPhotosPayload,
) =>
  apiPost<StudioBookingGallery>(
    `/api/admin/studio/galleries/${galleryId}/photos`,
    payload,
  );

export const useStudioBookingGallery = (bookingId: string) =>
  useQuery({
    queryKey: [...STUDIO_GALLERIES_KEY, "booking", bookingId],
    queryFn: () => getStudioGalleryByBookingId(bookingId),
    enabled: !!bookingId,
  });

export const useCreateStudioGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioGallery,
    onSuccess: (gallery) => {
      queryClient.invalidateQueries({
        queryKey: [...STUDIO_GALLERIES_KEY, "booking", gallery.bookingId],
      });
      toast.success("Booking gallery created");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useAddStudioGalleryPhotos = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      galleryId,
      payload,
    }: {
      galleryId: string;
      payload: AddStudioGalleryPhotosPayload;
    }) => addStudioGalleryPhotos(galleryId, payload),
    onSuccess: (gallery) => {
      queryClient.invalidateQueries({
        queryKey: [...STUDIO_GALLERIES_KEY, "booking", gallery.bookingId],
      });
      toast.success("Original photos uploaded successfully");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const addStudioGalleryEdit = (
  galleryId: string,
  payload: AddStudioGalleryEditPayload,
) =>
  apiPost<StudioBookingGallery>(
    `/api/admin/studio/galleries/${galleryId}/edits`,
    payload,
  );

  export const useAddStudioGalleryEdit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      galleryId,
      payload,
    }: {
      galleryId: string;
      payload: AddStudioGalleryEditPayload;
    }) => addStudioGalleryEdit(galleryId, payload),

    onSuccess: (gallery) => {
      queryClient.invalidateQueries({
        queryKey: [...STUDIO_GALLERIES_KEY, "booking", gallery.bookingId],
      });
      toast.success("Edited photo uploaded successfully");
    },

    onError: (error) => toast.error(errorMessage(error)),
  });
};