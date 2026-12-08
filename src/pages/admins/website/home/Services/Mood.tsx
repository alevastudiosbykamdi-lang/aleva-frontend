"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Plus, Pencil, Loader2, Tag } from "lucide-react";
import {
  useStudioMoods,
  useCreateStudioMood,
  useUpdateStudioMood,
  type StudioMood,
} from "@/api/requests/mood";
import ImageUploader from "@/components/shared/ImageUploader";
import { slugify } from "@/utils/getSlug";

const CreateMood = () => {
  const { data: moods = [], isLoading, isError } = useStudioMoods();

  const createMood = useCreateStudioMood();
  const updateMood = useUpdateStudioMood();

  const [open, setOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<StudioMood | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [additionalPrice, setAdditionalPrice] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const isEditing = Boolean(selectedMood);
  const isSaving = createMood.isPending || updateMood.isPending;

  const resetForm = () => {
    setName("");
    setSlug("");
    setImageUrl(null);
    setAdditionalPrice("");
    setSelectedMood(null);
  };

  const handleOpen = (mood?: StudioMood) => {
    if (mood) {
      setSelectedMood(mood);
      setName(mood.name);
      setSlug(mood.slug);
      setImageUrl(mood.imageUrl ?? null);
      setAdditionalPrice(
        mood.additionalPrice != null ? String(mood.additionalPrice) : "",
      );
    } else {
      resetForm();
    }

    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const payload = {
      name: name.trim(),
      slug,
      imageUrl,
      additionalPrice:
        additionalPrice.trim() === "" ? null : Number(additionalPrice),
    };

    const onSuccess = () => {
      setOpen(false);
      resetForm();
    };

    if (selectedMood) {
      updateMood.mutate(
        {
          id: selectedMood.id,
          payload,
        },
        { onSuccess },
      );
    } else {
      createMood.mutate(payload, { onSuccess });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-[#2c2825]">
            Studio Moods
          </h2>
          <p className="mt-1 text-xs text-[#887b6e]">
            Manage the moods available for your studio.
          </p>
        </div>

        <Dialog
          open={open}
          onOpenChange={(value) => {
            setOpen(value);

            if (!value) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => handleOpen()}
              className="bg-[#2c2825] text-white hover:bg-[#403832]"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Mood
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                {isEditing ? "Edit Mood" : "Create Mood"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-5 pt-2">
              <div className="space-y-2">
                <Label htmlFor="mood-name">Name</Label>
                <Input
                  id="mood-name"
                  value={name}
                  onChange={(e) => {
                    const value = e.target.value;
                    setName(value);
                    setSlug(slugify(value));
                  }}
                  placeholder="e.g. Romantic"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mood-slug">Slug</Label>
                <Input
                  id="mood-slug"
                  value={slug}
                  readOnly
                  placeholder="Automatically generated"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mood-additional-price">
                  Additional Price (₦)
                </Label>
                <Input
                  id="mood-additional-price"
                  type="number"
                  min="0"
                  step="1"
                  value={additionalPrice}
                  onChange={(e) => setAdditionalPrice(e.target.value)}
                  placeholder="e.g. 5000"
                />
              </div>

              <div className="space-y-2">
                <Label>Mood Image</Label>
                <ImageUploader
                  value={imageUrl}
                  onChange={setImageUrl}
                  onUploadingChange={setIsUploading}
                  disabled={isSaving}
                />
              </div>

              <Button
                type="submit"
                disabled={
                  isSaving ||
                  isUploading ||
                  !name.trim() ||
                  !slug ||
                  (additionalPrice.trim() !== "" &&
                    (Number(additionalPrice) < 0 ||
                      !Number.isFinite(Number(additionalPrice))))
                }
                className="w-full bg-[#2c2825] text-white hover:bg-[#403832]"
              >
                {(isSaving || isUploading) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                {isUploading
                  ? "Uploading image..."
                  : isEditing
                    ? "Save Changes"
                    : "Create Mood"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-xl border border-[#e7ded3] bg-[#f5f0ea]"
            />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Unable to load moods. Please try again.
        </p>
      ) : moods.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#ded3c5] py-16 text-center">
          <Tag className="mb-3 h-8 w-8 text-[#a99a89]" />
          <h3 className="font-serif text-lg text-[#2c2825]">
            No moods yet
          </h3>
          <p className="mt-1 text-xs text-[#887b6e]">
            Create your first studio mood to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {moods.map((mood) => (
            <div
              key={mood.id}
              className="group overflow-hidden rounded-xl border border-[#e7ded3] bg-white transition hover:border-[#b9a895] hover:shadow-sm"
            >
              <div className="relative h-44 bg-[#f4eee7]">
                {mood.imageUrl ? (
                  <img
                    src={mood.imageUrl}
                    alt={mood.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#a99a89]">
                    <Tag className="h-8 w-8" />
                  </div>
                )}

                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => handleOpen(mood)}
                  className="absolute right-3 top-3 h-8 w-8 bg-white/90 text-[#2c2825] shadow-sm hover:bg-white"
                  aria-label={`Edit ${mood.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-4">
                <h3 className="font-serif text-lg text-[#2c2825]">
                  {mood.name}
                </h3>
                <p className="mt-1 text-xs text-[#998b7d]">
                  {mood.slug}
                </p>
                <p className="mt-2 text-sm font-medium text-[#9b654b]">
                  {mood.additionalPrice != null
                    ? `+₦${Number(mood.additionalPrice).toLocaleString("en-NG")}`
                    : "No additional charge"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreateMood;