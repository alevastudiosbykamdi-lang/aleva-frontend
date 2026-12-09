import { useState } from "react";
import {
  Camera,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  Send,
  CheckCircle2,
  Clock3,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

import { imageUpload } from "@/lib/ImageUpload";
import { apiPatch } from "@/api/clients";
import {
  useStudioBookingGallery,
  useCreateStudioGallery,
  useAddStudioGalleryPhotos,
  useAddStudioGalleryEdit,
} from "@/api/requests/studio-galleries";

interface BookingPhotoUploadPanelProps {
  bookingId: string;
}

interface PhotoDraft {
  id: string;
  imageUrl: string;
  imagePublicId: string;
  isUploading: boolean;
}

const BookingPhotoUploadPanel = ({
  bookingId,
}: BookingPhotoUploadPanelProps) => {
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [uploadingEditIds, setUploadingEditIds] = useState<string[]>([]);

  const {
    data: gallery,
    isLoading,
    isError,
    refetch,
  } = useStudioBookingGallery(bookingId);

  const createGallery = useCreateStudioGallery();
  const addPhotos = useAddStudioGalleryPhotos();
  const addEdit = useAddStudioGalleryEdit();

  const publishGallery = useMutation({
    mutationFn: () =>
      apiPatch(`/api/admin/studio/galleries/${gallery?.id}`, {
        status: "available",
      }),
    onSuccess: async () => {
      toast.success("Gallery is now available to the customer.");
      await refetch();
    },
    onError: () => {
      toast.error("Unable to publish gallery. Please try again.");
    },
  });

  const isSubmitting = createGallery.isPending || addPhotos.isPending;
  const hasUploadingPhotos = photos.some((photo) => photo.isUploading);
  const uploadedPhotos = photos.filter(
    (photo) => photo.imageUrl && photo.imagePublicId,
  );

  const hasOriginalPhotos = Boolean(gallery?.originalPhotos?.length);

  const selectedPhotos =
    gallery?.originalPhotos.filter((photo) => photo.isSelected) ?? [];

  const editedOriginalIds = new Set(
    gallery?.editedPhotos
      .filter((photo) => photo.originalPhotoId)
      .map((photo) => photo.originalPhotoId),
  );

  const editedCount = selectedPhotos.filter((photo) =>
    editedOriginalIds.has(photo.id),
  ).length;

  const selectionSubmitted = Boolean(gallery?.selectionSubmittedAt);

  const getEditingStatus = () => {
    if (!selectionSubmitted) return "Awaiting customer selections";
    if (!selectedPhotos.length) return "No photos selected";
    if (editedCount === selectedPhotos.length) return "Editing completed";
    if (editedCount > 0) return "Editing in progress";
    return "Selections received";
  };

  const handleFilesUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!files.length || hasOriginalPhotos) return;

    const drafts: PhotoDraft[] = files.map(() => ({
      id: crypto.randomUUID(),
      imageUrl: "",
      imagePublicId: "",
      isUploading: true,
    }));

    setPhotos((prev) => [...prev, ...drafts]);

    const results = await Promise.allSettled(
      files.map((file) => imageUpload(file)),
    );

    let successCount = 0;

    results.forEach((result, index) => {
      const draftId = drafts[index].id;

      if (
        result.status === "fulfilled" &&
        result.value.secureUrl &&
        result.value.publicId
      ) {
        setPhotos((prev) =>
          prev.map((photo) =>
            photo.id === draftId
              ? {
                  ...photo,
                  imageUrl: result.value.secureUrl,
                  imagePublicId: result.value.publicId!,
                  isUploading: false,
                }
              : photo,
          ),
        );

        successCount++;
      } else {
        setPhotos((prev) =>
          prev.filter((photo) => photo.id !== draftId),
        );
      }
    });

    if (successCount > 0) {
      toast.success(`${successCount} photo(s) uploaded successfully`);
    }

    if (successCount < files.length) {
      toast.error(
        `${files.length - successCount} photo(s) failed to upload`,
      );
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  };

  const handleSubmit = async () => {
    if (
      !uploadedPhotos.length ||
      hasUploadingPhotos ||
      isSubmitting ||
      hasOriginalPhotos
    ) {
      return;
    }

    try {
      let activeGallery = gallery;

      if (!activeGallery) {
        activeGallery = await createGallery.mutateAsync({
          bookingId,
        });
      }

      await addPhotos.mutateAsync({
        galleryId: activeGallery.id,
        payload: {
          photos: uploadedPhotos.map((photo, index) => ({
            imageUrl: photo.imageUrl,
            imagePublicId: photo.imagePublicId,
            sortOrder: activeGallery.originalPhotos.length + index,
          })),
        },
      });

      setPhotos([]);
      await refetch();
    } catch {
      // Mutation hooks display the error toast.
    }
  };

  const handlePublish = () => {
    if (!gallery || !gallery.originalPhotos.length) return;
    publishGallery.mutate();
  };

  const handleEditedPhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    originalPhotoId: string,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !gallery || uploadingEditIds.includes(originalPhotoId)) {
      return;
    }

    setUploadingEditIds((prev) => [...prev, originalPhotoId]);

    try {
      const uploaded = await imageUpload(file);

      if (!uploaded.secureUrl || !uploaded.publicId) {
        throw new Error("Unable to upload edited photo.");
      }

      await addEdit.mutateAsync({
        galleryId: gallery.id,
        payload: {
          imageUrl: uploaded.secureUrl,
          imagePublicId: uploaded.publicId,
          originalPhotoId,
        },
      });

      await refetch();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Unable to upload edited photo. Please try again.");
      }
    } finally {
      setUploadingEditIds((prev) =>
        prev.filter((id) => id !== originalPhotoId),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-[#e8dfd5] bg-white/30/30/30 p-10">
        <Loader2 className="animate-spin text-[#9b654b]" size={22} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-[#e8dfd5] bg-white/30/30/30 p-6">
        <p className="text-sm text-red-500">
          Unable to load this booking's gallery.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-medium text-[#9b654b] hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-2xl border border-[#e8dfd5] bg-white/30/30/30 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#2c2825]">
            Original photographs
          </h3>
          <p className="mt-1 text-xs text-[#887a6d]">
            {hasOriginalPhotos
              ? "Original photos uploaded for this booking."
              : "Upload the original photos for the customer to select."}
          </p>
        </div>

        <span className="rounded-full bg-[#f8f1eb] px-3 py-1.5 text-xs font-medium text-[#9b654b]">
          {gallery?.originalPhotos.length ?? 0} uploaded
        </span>
      </div>

      {!hasOriginalPhotos && (
        <>
          <label
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#dcd1c2] bg-[#faf7f3] px-6 py-10 text-center transition hover:border-[#9b654b] hover:bg-[#f8f1eb] ${
              hasUploadingPhotos || isSubmitting
                ? "pointer-events-none opacity-50"
                : ""
            }`}
          >
            <div className="mb-3 rounded-full bg-white/30/30/30 p-4">
              <ImagePlus size={26} className="text-[#9b654b]" />
            </div>

            <p className="text-sm font-semibold text-[#2c2825]">
              Select photos
            </p>

            <p className="mt-1 text-xs text-[#887a6d]">
              Choose multiple images from your device
            </p>

            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={hasUploadingPhotos || isSubmitting}
              onChange={handleFilesUpload}
            />
          </label>

          {photos.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#2c2825]">
                  Selected photos ({photos.length})
                </h4>

                <button
                  type="button"
                  onClick={() => setPhotos([])}
                  disabled={hasUploadingPhotos || isSubmitting}
                  className="text-xs text-red-500 hover:underline disabled:opacity-50"
                >
                  Clear all
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-[#e8dfd5] bg-[#faf7f3]"
                  >
                    {photo.imageUrl ? (
                      <img
                        src={photo.imageUrl}
                        alt="Selected original"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2">
                        <Loader2
                          size={22}
                          className="animate-spin text-[#9b654b]"
                        />
                        <span className="text-xs text-[#887a6d]">
                          Uploading...
                        </span>
                      </div>
                    )}

                    {!photo.isUploading && (
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        disabled={isSubmitting}
                        className="absolute right-2 top-2 rounded-full bg-white/30/30/30/90 p-2 text-red-500 opacity-100 shadow-sm transition hover:bg-white/30/30/30 sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label="Remove photo"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee7df] pt-4">
                <p className="text-xs text-[#887a6d]">
                  {uploadedPhotos.length} of {photos.length} photos ready
                </p>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={
                    !uploadedPhotos.length ||
                    hasUploadingPhotos ||
                    isSubmitting
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9b654b] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#80513d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Saving photos...
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      Add Client's Photos
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {hasOriginalPhotos && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gallery!.originalPhotos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-square overflow-hidden rounded-xl border border-[#e8dfd5]"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.caption || "Original photograph"}
                  className="h-full w-full object-cover"
                />

                {photo.isSelected && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-white/30/30/30/95 px-2.5 py-1 text-[10px] font-semibold text-green-700 shadow-sm">
                    Selected by customer
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-[#f8f1eb] p-3 text-xs text-[#80513d]">
            <CheckCircle2 size={16} />
            Original photos have been saved. Initial upload is complete.
          </div>
        </div>
      )}

      {gallery &&
        gallery.status !== "available" &&
        hasOriginalPhotos && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#eee7df] pt-5">
            <div>
              <h4 className="text-sm font-semibold text-[#2c2825]">
                Make gallery available
              </h4>
              <p className="mt-1 text-xs text-[#887a6d]">
                The customer will be able to view and select photos.
              </p>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishGallery.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#9b654b] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#80513d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {publishGallery.isPending ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Send size={15} />
                  Make Gallery Available
                </>
              )}
            </button>
          </div>
        )}

      {gallery?.status === "available" && (
        <div className="flex items-center gap-2 rounded-lg bg-[#f0f7f1] p-3 text-xs font-medium text-green-700">
          <CheckCircle2 size={16} />
          This gallery is available to the customer.
        </div>
      )}

      {hasOriginalPhotos && (
        <div className="space-y-5 border-t border-[#eee7df] pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#2c2825]">
                Customer selections & editing
              </h3>
              <p className="mt-1 text-xs text-[#887a6d]">
                Track the customer's choices and upload their edited photos.
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                selectionSubmitted
                  ? "bg-[#f0f7f1] text-green-700"
                  : "bg-[#f8f1eb] text-[#9b654b]"
              }`}
            >
              {getEditingStatus()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#faf7f3] p-4">
              <p className="text-xs text-[#887a6d]">Selected photos</p>
              <p className="mt-2 text-xl font-semibold text-[#2c2825]">
                {selectedPhotos.length}
              </p>
            </div>

            <div className="rounded-xl bg-[#faf7f3] p-4">
              <p className="text-xs text-[#887a6d]">Edited photos</p>
              <p className="mt-2 text-xl font-semibold text-[#2c2825]">
                {editedCount}
              </p>
            </div>

            <div className="col-span-2 rounded-xl bg-[#faf7f3] p-4 sm:col-span-1">
              <p className="text-xs text-[#887a6d]">Remaining</p>
              <p className="mt-2 text-xl font-semibold text-[#2c2825]">
                {Math.max(selectedPhotos.length - editedCount, 0)}
              </p>
            </div>
          </div>

          {!selectionSubmitted ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#e8dfd5] bg-[#faf7f3] p-4">
              <Clock3 size={19} className="mt-0.5 shrink-0 text-[#9b654b]" />
              <div>
                <p className="text-sm font-semibold text-[#2c2825]">
                  Awaiting customer selections
                </p>
                <p className="mt-1 text-xs leading-5 text-[#887a6d]">
                  The editing section will become available once the customer
                  has selected and submitted their photos.
                </p>
              </div>
            </div>
          ) : selectedPhotos.length === 0 ? (
            <div className="rounded-xl border border-[#e8dfd5] bg-[#faf7f3] p-4">
              <p className="text-sm font-semibold text-[#2c2825]">
                No photos selected
              </p>
              <p className="mt-1 text-xs text-[#887a6d]">
                The customer has submitted their selection, but no original
                photos are marked as selected.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-[#9b654b]" />
                <h4 className="text-sm font-semibold text-[#2c2825]">
                  Photos selected by customer
                </h4>
              </div>

              {selectedPhotos.map((photo, index) => {
                const edits =
                  gallery?.editedPhotos.filter(
                    (edit) => edit.originalPhotoId === photo.id,
                  ) ?? [];

                const isUploading = uploadingEditIds.includes(photo.id);

                return (
                  <div
                    key={photo.id}
                    className="rounded-xl border border-[#e8dfd5] p-4"
                  >
                    <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-[#faf7f3]">
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption || "Selected original"}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-white/30/30/30/95 px-2 py-1 text-[10px] font-semibold text-[#80513d]">
                          Original {index + 1}
                        </span>
                      </div>

                      <div className="min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#2c2825]">
                              {photo.caption || `Selected photo ${index + 1}`}
                            </p>
                            <p className="mt-1 text-xs text-[#887a6d]">
                              {edits.length
                                ? `${edits.length} edited version(s) uploaded`
                                : "No edited version uploaded yet"}
                            </p>
                          </div>

                          {edits.length > 0 && (
                            <span className="rounded-full bg-[#f0f7f1] px-2.5 py-1 text-[10px] font-medium text-green-700">
                              Edited
                            </span>
                          )}
                        </div>

                        {edits.length > 0 && (
                          <div className="grid grid-cols-3 gap-2">
                            {edits.map((edit) => (
                              <div key={edit.id} className="space-y-1">
                                <div className="aspect-square overflow-hidden rounded-lg border border-[#e8dfd5]">
                                  <img
                                    src={edit.imageUrl}
                                    alt={edit.caption || "Edited photograph"}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <p className="text-[10px] text-[#887a6d]">
                                  Edited version
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <label
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#9b654b] px-4 py-2.5 text-xs font-semibold text-[#9b654b] transition hover:bg-[#f8f1eb] ${
                            isUploading
                              ? "pointer-events-none opacity-50"
                              : ""
                          }`}
                        >
                          {isUploading ? (
                            <>
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                              Uploading edited photo...
                            </>
                          ) : (
                            <>
                              <Camera size={15} />
                              {edits.length
                                ? "Upload another edit"
                                : "Upload edited photo"}
                            </>
                          )}

                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(event) =>
                              handleEditedPhotoUpload(event, photo.id)
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingPhotoUploadPanel;