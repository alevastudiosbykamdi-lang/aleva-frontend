"use client";

import {
  createCustomizationOption,
  updateCustomizationOption,
  type CustomizationCategory,
  type CustomizationOption,
} from "@/api/requests/customization";
import { AppDrawer } from "@/components/shared/drawer/DataDrawer";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { imageUpload } from "@/lib/ImageUpload";
import { BreakTextarea } from "@/components/shared/BreakTextArea";


interface HeroPageDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  option: CustomizationOption | null;
  onSaved: () => void;
  category: CustomizationCategory;
}

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i;

function isVideoUrl(url: string | null | undefined) {
  if (!url) return false;
  return VIDEO_EXT.test(url) || url.includes("/video/upload/");
}

const  HeroPageDrawer = ({
  open,
  onOpenChange,
  option,
  onSaved,
  category,
}: HeroPageDrawerProps) => {
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState<"active" | "inactive">("inactive");
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewIsVideo, setPreviewIsVideo] = useState(false);

  const isEditing = Boolean(option);
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-customizations"] });
    onSaved();
  };

  const createMutation = useMutation({
    mutationFn: createCustomizationOption,
    onSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: updateCustomizationOption,
    onSuccess,
  });

  const saving =
    uploading || createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (option) {
      setDescription(option.description ?? "");
      setSortOrder(option.sortOrder);
      setStatus(option.status);
      setPreview(option.imageUrl);
      setPreviewIsVideo(isVideoUrl(option.imageUrl));
    } else {
      setDescription("");
      setSortOrder(0);
      setStatus("inactive");
      setPreview(null);
      setPreviewIsVideo(false);
    }
    setFile(null);
  }, [option, open]);

  // Free the temporary blob URL when the preview changes / unmounts.
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setPreviewIsVideo(selectedFile.type.startsWith("video/"));
  };

  const handleSave = async () => {
    if (!preview) {
      toast.error("Please upload an image or video.");
      return;
    }

    try {
      let imageUrl = option?.imageUrl ?? null;
      let imagePublicId = option?.imagePublicId ?? null;

      if (file) {
        setUploading(true);
        try {
          const uploaded = await imageUpload(file);
          imageUrl = uploaded.secureUrl;
          imagePublicId = uploaded.publicId;
        } finally {
          setUploading(false);
        }
      }

      const payload = {
        name: option?.name ?? "hero",
        slug:  `hero-${Date.now().toString(36)}`,
        imageUrl,
        imagePublicId,
        description: description.trim() || null,
        status,
        sortOrder,
      };

      if (option) {
        updateMutation.mutate({
          id: option.id,
          payload: { categoryId: option.categoryId, ...payload },
        });
      } else {
        createMutation.mutate({ categoryId: category.id, ...payload });
      }
    } catch (error) {
      setUploading(false);
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving."
      );
    }
  };

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Hero Item" : "Add Hero Item"}
      width="w-[520px] lg:max-w-[520px]!"
    >
      <div className="space-y-7">
        {/* Media (image or video) */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Image or video
          </label>

          <label className="group block cursor-pointer">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl border-2 border-dashed bg-muted transition group-hover:border-black">
              {preview ? (
                <>
                  {previewIsVideo ? (
                    <video
                      key={preview}
                      src={preview}
                      className="h-full w-full object-cover"
                      muted
                      loop
                      autoPlay
                      playsInline
                    />
                  ) : (
                    <img
                      src={preview}
                      alt="Hero preview"
                      className="h-full w-full object-cover"
                    />
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-black/60 px-4 py-3 text-xs text-white">
                    Click to replace {previewIsVideo ? "video" : "image"}
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-sm">
                    +
                  </div>
                  <p className="text-sm font-medium">Upload image or video</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Click to choose a file
                  </p>
                </div>
              )}
            </div>

            <input
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        {/* Description */}
        <BreakTextarea
          label="Description"
          value={description}
          onChange={setDescription}
        />

        {/* Sort order */}
        <div>
          <label className="mb-2 block text-sm font-medium">Sort order</label>

          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(event) => setSortOrder(Number(event.target.value))}
            className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black"
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Lower numbers appear first.
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Active</p>

            <p className="mt-1 text-xs text-muted-foreground">
              Show this item on the homepage.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setStatus((current) =>
                current === "active" ? "inactive" : "active"
              )
            }
            className={`relative h-6 w-11 rounded-full transition ${
              status === "active" ? "bg-black" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                status === "active" ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Uploading..."
              : saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Item"}
          </button>
        </div>
      </div>
    </AppDrawer>
  );
}

export default HeroPageDrawer