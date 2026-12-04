
"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Loader2, Plus, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AppDrawer } from "@/components/shared/drawer/DataDrawer";
import { imageUpload } from "@/lib/ImageUpload";
import {
  createMakeup,
  updateMakeup,
  type Makeup,
} from "@/api/requests/makeup";

interface MakeupDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  makeup: Makeup | null;
  onSaved: () => void;
}

interface ImageItem {
  id: string;
  url: string;
  file: File | null;
}

const MakeupDrawer = ({
  open,
  onOpenChange,
  makeup,
  onSaved,
}: MakeupDrawerProps) => {
  const queryClient = useQueryClient();
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const isEditing = Boolean(makeup);

  useEffect(() => {
    if (makeup) {
      setName(makeup.name);
      setDescription(makeup.description ?? "");
      setStartingPrice(
        makeup.startingPrice != null ? String(makeup.startingPrice) : ""
      );
      setDurationMinutes(
        makeup.durationMinutes != null
          ? String(makeup.durationMinutes)
          : ""
      );
      setSortOrder(makeup.sortOrder);
      setIsActive(makeup.isActive);
      setImages(
        (makeup.images ?? []).map((url, index) => ({
          id: `existing-${index}`,
          url,
          file: null,
        }))
      );
    } else {
      setName("");
      setDescription("");
      setStartingPrice("");
      setDurationMinutes("");
      setSortOrder(0);
      setIsActive(true);
      setImages([]);
    }
  }, [makeup, open]);

  const createMutation = useMutation({
    mutationFn: createMakeup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-makeup"] });
      toast.success("Makeup created");
      onSaved();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to create makeup."
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateMakeup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-makeup"] });
      toast.success("Makeup updated");
      onSaved();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to update makeup."
      );
    },
  });

  const saving = createMutation.isPending || updateMutation.isPending;
  const busy = saving || uploading;

  const handleAddImage = () => {
    setImages((current) => [
      ...current,
      {
        id: `new-${Date.now()}-${Math.random()}`,
        url: "",
        file: null,
      },
    ]);
  };

  const handleFileChange = (id: string, file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    const preview = URL.createObjectURL(file);

    setImages((current) =>
      current.map((image) =>
        image.id === id
          ? { ...image, url: preview, file }
          : image
      )
    );
  };

  const handleRemoveImage = (id: string) => {
    setImages((current) => current.filter((image) => image.id !== id));
    delete fileInputRefs.current[id];
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Please enter a makeup name.");
      return;
    }

    if (busy) return;

    try {
      setUploading(true);

      const uploadedImages: string[] = [];

      for (const image of images) {
        if (image.file) {
          const uploaded = await imageUpload(image.file);
          uploadedImages.push(uploaded.secureUrl);
        } else if (image.url && !image.url.startsWith("blob:")) {
          uploadedImages.push(image.url);
        }
      }

      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        startingPrice:
          startingPrice.trim() === "" ? null : Number(startingPrice),
        durationMinutes:
          durationMinutes.trim() === "" ? null : Number(durationMinutes),
        images: uploadedImages,
        isActive,
        sortOrder,
      };

      if (makeup) {
        updateMutation.mutate({
          id: makeup.id,
          payload,
        });
      } else {
        createMutation.mutate(payload);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while uploading images."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Makeup" : "Add Makeup"}
      width="w-[520px] lg:max-w-[520px]!"
    >
      <div className="space-y-7">
        {/* Basic information */}
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Makeup Name
            </label>
            <input
              value={name}
              disabled={busy}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Bridal Makeup"
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black disabled:opacity-60"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              value={description}
              disabled={busy}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe this makeup service..."
              rows={4}
              className="w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Starting Price
              </label>
              <input
                type="number"
                min={0}
                value={startingPrice}
                disabled={busy}
                onChange={(event) => setStartingPrice(event.target.value)}
                placeholder="e.g. 80000"
                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black disabled:opacity-60"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={1}
                value={durationMinutes}
                disabled={busy}
                onChange={(event) => setDurationMinutes(event.target.value)}
                placeholder="e.g. 120"
                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* Portfolio images */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <label className="text-sm font-medium">
                Makeup Images
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload multiple portfolio images for this makeup service.
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleAddImage}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition hover:bg-muted disabled:opacity-50"
            >
              <Plus size={14} />
              Add Image
            </button>
          </div>

          {images.length === 0 ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleAddImage}
              className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/20 px-5 py-10 text-center transition hover:border-black disabled:opacity-50"
            >
              <ImagePlus size={26} className="mb-3 text-muted-foreground" />
              <p className="text-sm font-medium">Add portfolio images</p>
              <p className="mt-1 text-xs text-muted-foreground">
                You can upload multiple images
              </p>
            </button>
          ) : (
            <div className="space-y-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="rounded-xl border p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">
                      Image {index + 1}
                    </p>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemoveImage(image.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <input
                    ref={(element) => {
                      fileInputRefs.current[image.id] = element;
                    }}
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={busy}
                    onChange={(event) =>
                      handleFileChange(image.id, event.target.files?.[0])
                    }
                  />

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => fileInputRefs.current[image.id]?.click()}
                    className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/30 transition hover:border-black disabled:cursor-not-allowed"
                  >
                    {image.url ? (
                      <>
                        <img
                          src={image.url}
                          alt={`Makeup portfolio ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-2 text-left text-xs text-white">
                          Click to replace image
                        </span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center">
                        <ImagePlus size={22} className="mb-2 text-muted-foreground" />
                        <span className="text-xs font-medium">
                          Choose image
                        </span>
                      </div>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sort order */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Sort Order
          </label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            disabled={busy}
            onChange={(event) => setSortOrder(Number(event.target.value))}
            className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-black disabled:opacity-60"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Lower numbers appear first.
          </p>
        </div>

        {/* Active */}
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Active</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Show this makeup service on the website.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => setIsActive((current) => !current)}
            className={`relative h-6 w-11 rounded-full transition ${
              isActive ? "bg-black" : "bg-gray-300"
            } disabled:opacity-50`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                isActive ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={busy}
            className="flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={busy || !name.trim()}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {uploading ? "Uploading images..." : "Saving..."}
              </>
            ) : (
              <>
                <Check size={16} />
                {isEditing ? "Save Changes" : "Add Makeup"}
              </>
            )}
          </button>
        </div>
      </div>
    </AppDrawer>
  );
};

export default MakeupDrawer;
