
"use client";

import {
  createCustomizationOption,
  updateCustomizationOption,
  type CustomizationCategory,
  type CustomizationOption,
} from "@/api/requests/customization";
import { AppDrawer } from "@/components/shared/drawer/DataDrawer";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { imageUpload } from "@/lib/ImageUpload";
import { BreakTextarea } from "@/components/shared/BreakTextArea";
import { Upload, X } from "lucide-react";

interface MomentsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  option: CustomizationOption | null;
  onSaved: () => void;
  category: CustomizationCategory;
}

interface SelectedImage {
  file: File;
  preview: string;
}

const MomentsDrawer = ({
  open,
  onOpenChange,
  option,
  onSaved,
  category,
}: MomentsDrawerProps) => {
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState<"active" | "inactive">("inactive");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [uploading, setUploading] = useState(false);

  const imagesRef = useRef<SelectedImage[]>([]);
  const queryClient = useQueryClient();

  const isEditing = Boolean(option);
  const saving = uploading;

  const updateImages = (nextImages: SelectedImage[]) => {
    imagesRef.current = nextImages;
    setImages(nextImages);
  };

  const clearImages = () => {
    imagesRef.current.forEach((image) =>
      URL.revokeObjectURL(image.preview)
    );
    imagesRef.current = [];
    setImages([]);
  };

  useEffect(() => {
    if (open) {
      setDescription(option?.description ?? "");
      setSortOrder(option?.sortOrder ?? 0);
      setStatus(option?.status ?? "inactive");
      clearImages();
    }
  }, [option, open]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) =>
        URL.revokeObjectURL(image.preview)
      );
    };
  }, []);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []).filter(
      (file) => file.type.startsWith("image/")
    );

    if (!selectedFiles.length) {
      toast.error("Please select valid image files.");
      return;
    }

    const newImages = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    updateImages([...images, ...newImages]);

    // Allow selecting the same files again.
    event.target.value = "";
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(images[index].preview);
    updateImages(images.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (isEditing && !option) return;

    if (isEditing && images.length > 1) {
      toast.error("You can only replace one image when editing.");
      return;
    }

    if (!isEditing && images.length === 0) {
      toast.error("Please select at least one image.");
      return;
    }

    try {
      setUploading(true);

      if (option) {
        let imageUrl = option.imageUrl;
        let imagePublicId = option.imagePublicId;

        if (images.length > 0) {
          const uploaded = await imageUpload(images[0].file);
          imageUrl = uploaded.secureUrl;
          imagePublicId = uploaded.publicId;
        }

        await updateCustomizationOption({
          id: option.id,
          payload: {
            categoryId: option.categoryId,
            name: option.name,
            slug: option.slug,
            imageUrl,
            imagePublicId,
            description: description.trim() || null,
            status,
            sortOrder,
          },
        });
      } else {
        let successful = 0;
        const failed: string[] = [];

        for (let i = 0; i < images.length; i++) {
          try {
            const uploaded = await imageUpload(images[i].file);

            await createCustomizationOption({
              categoryId: category.id,
              name: "Moments",
              slug: `moments-${Date.now().toString(36)}-${i}`,
              imageUrl: uploaded.secureUrl,
              imagePublicId: uploaded.publicId,
              description: description.trim() || null,
              status,
              sortOrder: sortOrder + i,
            });

            successful++;
          } catch {
            failed.push(images[i].file.name);
          }
        }

        if (failed.length > 0) {
          toast.error(
            `${successful} uploaded successfully. ${failed.length} failed.`
          );
        }

        if (successful === 0) {
          return;
        }
      }

      queryClient.invalidateQueries({
        queryKey: ["admin-customizations"],
      });

      if (option) {
        toast.success("Moments item updated successfully.");
      } else if (images.length > 0) {
        // Partial failures have already been reported above.
        // The successful items have been saved.
      }

      clearImages();
      onSaved();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Moments Item" : "Add Moments Items"}
      width="w-[520px] lg:max-w-[520px]!"
    >
      <div className="space-y-7">
        {/* Image Upload */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-medium">
              Images
            </label>

            {!isEditing && (
              <span className="text-xs text-muted-foreground">
                {images.length} selected
              </span>
            )}
          </div>

          {!isEditing && (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition hover:border-black hover:bg-muted/30">
              <Upload size={26} className="mb-3 text-muted-foreground" />

              <p className="text-sm font-medium">
                Click to upload images
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Select 5 or more images at once
              </p>

              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
                disabled={saving}
              />
            </label>
          )}

          {isEditing && (
            <label className="block cursor-pointer">
              <div className="rounded-xl border-2 border-dashed p-5 text-center transition hover:border-black">
                <Upload size={22} className="mx-auto mb-2" />
                <p className="text-sm font-medium">
                  Replace image
                </p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={saving}
                />
              </div>
            </label>
          )}

          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {images.map((image, index) => (
                <div
                  key={`${image.file.name}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border bg-muted"
                >
                  <img
                    src={image.preview}
                    alt={image.file.name}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    disabled={saving}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-100 transition hover:bg-red-600"
                  >
                    <X size={14} />
                  </button>

                  <div className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-[10px] text-white">
                    {image.file.name}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <BreakTextarea
          label="Description"
          value={description}
          onChange={setDescription}
        />

        {/* Sort order */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Starting sort order
          </label>

          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(Number(event.target.value))
            }
            className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black"
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Each uploaded image gets the next sort order.
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Active</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Show these items on the homepage.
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
            disabled={saving || (!isEditing && images.length === 0)}
            className="flex-1 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Uploading..."
              : isEditing
                ? "Save Changes"
                : `Upload ${images.length} ${images.length === 1 ? "Image" : "Images"}`}
          </button>
        </div>
      </div>
    </AppDrawer>
  );
};

export default MomentsDrawer;
