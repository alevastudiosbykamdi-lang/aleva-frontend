
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppDrawer } from "@/components/shared/drawer/DataDrawer";
import ImageUploader from "@/components/shared/ImageUploader";
import {
  type StudioService,
  type StudioServiceMood,
  type ServiceMoodPayload,
  type CreateStudioServicePayload,
  useCreateStudioService,
  useUpdateStudioService,
} from "@/api/requests/services";
import {
  type StudioMood,
  useStudioMoods,
} from "@/api/requests/mood";
import { BreakTextarea } from "@/components/shared/BreakTextArea";
import { slugify } from "@/utils/getSlug";
import { validateStudioService } from "@/utils/validateStudioService";

interface ServiceDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: StudioService | null;
  onSaved: () => void;
}

interface SelectedServiceMood {
  mood: Pick<StudioServiceMood, "id" | "name" | "slug" | "imageUrl">;
  additionalPrice: string;
}

const toNumberOrNull = (value: string) =>
  value.trim() === "" ? null : Number(value);

const labelClass =
  "mb-2 block text-[9px] font-semibold uppercase tracking-[0.15em] text-[#887a6d]";

const inputClass =
  "w-full border border-[#ddd4c5] bg-white/45 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#9f8667]";

export function ServiceDrawer({
  open,
  onOpenChange,
  service,
  onSaved,
}: ServiceDrawerProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [estimatedPhotoCount, setEstimatedPhotoCount] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const [preview, setPreview] = useState<string | null>(null);
  const [coverImagePublicId, setCoverImagePublicId] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState(false);

  const [selectedMoods, setSelectedMoods] = useState<
    Record<string, SelectedServiceMood>
  >({});

  const isEditing = Boolean(service);

  const { data: moods = [], isLoading: moodsLoading } = useStudioMoods();

  const createMutation = useCreateStudioService({ onSuccess: onSaved });
  const updateMutation = useUpdateStudioService({ onSuccess: onSaved });

  const saving =
    uploading || createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (service) {
      setName(service.name);
      setSlug(service.slug);
      setSlugTouched(true);
      setTagline(service.tagline ?? "");
      setDescription(service.description ?? "");
      setStartingPrice(
        service.startingPrice === null ? "" : String(service.startingPrice)
      );
      setDurationMinutes(
        service.durationMinutes === null
          ? ""
          : String(service.durationMinutes)
      );
      setEstimatedPhotoCount(
        service.estimatedPhotoCount === null
          ? ""
          : String(service.estimatedPhotoCount)
      );
      setSortOrder(String(service.sortOrder));
      setIsActive(service.isActive);
      setPreview(service.coverImageUrl);
      setCoverImagePublicId(service.coverImagePublicId ?? null);

      setSelectedMoods(
        Object.fromEntries(
          (service.moods ?? []).map((mood) => [
            mood.id,
            {
              mood: {
                id: mood.id,
                name: mood.name,
                slug: mood.slug,
                imageUrl: mood.imageUrl,
              },
              additionalPrice:
                mood.additionalPrice === null
                  ? ""
                  : String(mood.additionalPrice),
            },
          ])
        )
      );
    } else {
      setName("");
      setSlug("");
      setSlugTouched(false);
      setTagline("");
      setDescription("");
      setStartingPrice("");
      setDurationMinutes("");
      setEstimatedPhotoCount("");
      setSortOrder("0");
      setIsActive(true);
      setPreview(null);
      setCoverImagePublicId(null);
      setSelectedMoods({});
    }
  }, [service, open]);

  const handleNameChange = (value: string) => {
    setName(value);

    if (!isEditing && !slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleMoodToggle = (mood: StudioMood) => {
    setSelectedMoods((current) => {
      const updated = { ...current };

      if (updated[mood.id]) {
        delete updated[mood.id];
      } else {
        updated[mood.id] = {
          mood: {
            id: mood.id,
            name: mood.name,
            slug: mood.slug,
            imageUrl: mood.imageUrl ?? null,
          },
          additionalPrice: "",
        };
      }

      return updated;
    });
  };

  const handleMoodPriceChange = (moodId: string, value: string) => {
    setSelectedMoods((current) => ({
      ...current,
      [moodId]: {
        ...current[moodId],
        additionalPrice: value,
      },
    }));
  };

  const validate = (): string | null => {
    const error = validateStudioService({
      name,
      slug,
      tagline,
      startingPrice,
      durationMinutes,
      estimatedPhotoCount,
      sortOrder,
    });

    if (error) return error;

    for (const { mood, additionalPrice } of Object.values(selectedMoods)) {
      const price = toNumberOrNull(additionalPrice);

      if (price !== null && (!Number.isFinite(price) || price < 0)) {
        return `Additional price for ${mood.name} must be 0 or more.`;
      }
    }

    return null;
  };

  const getMoodsPayload = (): ServiceMoodPayload[] =>
    Object.values(selectedMoods).map(({ mood, additionalPrice }) => ({
      id: mood.id,
      name: mood.name,
      slug: mood.slug,
      imageUrl: mood.imageUrl,
      additionalPrice: toNumberOrNull(additionalPrice),
    }));

  const handleSave = () => {
    const error = validate();

    if (error) {
      toast.error(error);
      return;
    }

    const payload: CreateStudioServicePayload = {
      name: name.trim(),
      slug: slug.trim(),
      tagline: tagline.trim() || null,
      description: description.trim() || null,
      startingPrice: toNumberOrNull(startingPrice),
      durationMinutes: toNumberOrNull(durationMinutes),
      estimatedPhotoCount: toNumberOrNull(estimatedPhotoCount),
      coverImageUrl: preview,
      coverImagePublicId,
      isActive,
      sortOrder: Number(sortOrder || 0),
      moods: getMoodsPayload(),
    };

    if (service) {
      updateMutation.mutate({ id: service.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Service" : "Add Service"}
      width="w-[520px] lg:max-w-[520px]!"
    >
      <div className="space-y-7">
        {/* Cover image */}
        <div>
          <label className={labelClass}>Cover image</label>

          <ImageUploader
            value={preview}
            onChange={setPreview}
            onPublicIdChange={setCoverImagePublicId}
            onUploadingChange={setUploading}
            disabled={saving}
          />
        </div>

        {/* Name */}
        <div>
          <label className={labelClass}>Name</label>
          <input
            type="text"
            value={name}
            maxLength={255}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder="Portrait Session"
            className={inputClass}
          />
        </div>

        {/* Slug */}
        <div>
          <label className={labelClass}>Slug</label>
          <input
            type="text"
            value={slug}
            maxLength={255}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugTouched(true);
            }}
            placeholder="portrait-session"
            className={inputClass}
          />
          <p className="mt-1.5 text-[10px] text-[#887a6d]">
            Used in the page URL. Lowercase letters, numbers and hyphens only.
          </p>
        </div>

        {/* Tagline */}
        <div>
          <label className={labelClass}>Tagline</label>
          <input
            type="text"
            value={tagline}
            maxLength={500}
            onChange={(event) => setTagline(event.target.value)}
            placeholder="A relaxed portrait session"
            className={inputClass}
          />
        </div>

        {/* Description */}
        <BreakTextarea
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Describe this service..."
          labelClassName={labelClass.replace("mb-2 ", "")}
          inputClassName={`${inputClass} resize-none`}
          previewClassName="mt-2 border border-[#dcd1c2] bg-white/30 p-3"
        />

        {/* Price + duration */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Starting price (₦)</label>
            <input
              type="number"
              min={0}
              value={startingPrice}
              onChange={(event) => setStartingPrice(event.target.value)}
              placeholder="25000"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Duration (minutes)</label>
            <input
              type="number"
              min={1}
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(event.target.value)}
              placeholder="60"
              className={inputClass}
            />
          </div>
        </div>

        {/* Photo count + sort order */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Estimated photos</label>
            <input
              type="number"
              min={0}
              value={estimatedPhotoCount}
              onChange={(event) =>
                setEstimatedPhotoCount(event.target.value)
              }
              placeholder="10"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Sort order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Moods */}
        <div className="space-y-3">
          <div>
            <label className={labelClass}>Moods</label>
            <p className="text-[10px] text-[#887a6d]">
              Choose the inspirations available for this service.
            </p>
          </div>

          {moodsLoading ? (
            <p className="py-3 text-xs text-[#887a6d]">Loading inspirations...</p>
          ) : moods.length === 0 ? (
            <p className="border border-dashed border-[#dcd1c2] p-4 text-xs text-[#887a6d]">
              No inspirations available. Add inspirations from the Inspirations section first.
            </p>
          ) : (
            <div className="space-y-2">
              {moods.map((mood) => {
                const selected = Boolean(selectedMoods[mood.id]);

                return (
                  <div
                    key={mood.id}
                    className={`border p-3 transition ${
                      selected
                        ? "border-[#9f8667] bg-[#eee4d7]/40"
                        : "border-[#dcd1c2] bg-white/30"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => handleMoodToggle(mood)}
                        className="h-3.5 w-3.5 accent-[#2c2825]"
                      />

                      {mood.imageUrl ? (
                        <img
                          src={mood.imageUrl}
                          alt={mood.name}
                          className="h-10 w-10 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center bg-[#eee4d7] font-serif text-sm text-[#9c7c59]">
                          {mood.name.charAt(0)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#2c2825]">
                          {mood.name}
                        </p>
                        <p className="text-[10px] text-[#887a6d]">
                          {mood.slug}
                        </p>
                      </div>
                    </label>

                    {selected && (
                      <div className="mt-3 pl-7">
                        <label className={labelClass}>
                          Additional price (₦)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={selectedMoods[mood.id].additionalPrice}
                          onChange={(event) =>
                            handleMoodPriceChange(
                              mood.id,
                              event.target.value
                            )
                          }
                          placeholder="0"
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[10px] text-[#887a6d]">
            {Object.keys(selectedMoods).length} mood
            {Object.keys(selectedMoods).length === 1 ? "" : "s"} selected
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between border border-[#dcd1c2] bg-white/30 p-4">
          <div>
            <p className="text-xs font-medium text-[#2c2825]">Active</p>
            <p className="mt-1 text-[10px] text-[#887a6d]">
              Show this service on the website.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsActive((current) => !current)}
            className={`relative h-6 w-11 rounded-full transition ${
              isActive ? "bg-[#2c2825]" : "bg-[#d5c8b7]"
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                isActive ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 border-t border-[#dcd1c2] pt-5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="flex-1 border border-[#d5c8b7] bg-white/40 px-4 py-2.5 text-xs font-medium text-[#2c2825] transition hover:bg-white disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-[#2c2825] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#2c2825]/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Uploading..."
              : saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Service"}
          </button>
        </div>
      </div>
    </AppDrawer>
  );
}

export default ServiceDrawer;
