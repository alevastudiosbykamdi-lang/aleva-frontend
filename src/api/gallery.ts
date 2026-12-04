import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createGalleryImage,
  deleteGalleryImage,
  getAdminGallery,
} from "@/api/requests/gallery";
import type { GalleryImage } from "@/types";

export const GALLERY_KEY = ["admin-gallery"];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const useAdminGallery = () => {
  return useQuery<GalleryImage[]>({
    queryKey: GALLERY_KEY,
    queryFn: getAdminGallery,
  });
};

export const useCreateGalleryImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGalleryImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GALLERY_KEY });
      toast.success("Image added to gallery");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useDeleteGalleryImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteGalleryImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GALLERY_KEY });
      toast.success("Image removed");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};