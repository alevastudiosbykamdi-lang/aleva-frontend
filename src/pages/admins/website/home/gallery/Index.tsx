"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { imageUpload } from "@/lib/ImageUpload";

import type { GalleryImage } from "@/types";
import { useAdminGallery, useCreateGalleryImage, useDeleteGalleryImage } from "@/api/gallery";
import { normalizeCategory, StatCard, CategoryFilter, formatCategory, GallerySkeleton, EmptyGallery, GalleryCard } from "./GalleryHelpers";

const EMPTY_GALLERY: GalleryImage[] = [];

const GalleryPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading: loading, isError } = useAdminGallery();
  const gallery = data ?? EMPTY_GALLERY;

  const createImage = useCreateGalleryImage();
  const deleteImage = useDeleteGalleryImage();

  // Only covers the Cloudinary upload step; saving/deleting use the mutations above.
  const [uploadingFile, setUploadingFile] = useState(false);
  const uploading = uploadingFile || createImage.isPending;

  const [showUpload, setShowUpload] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Every category that already exists in the gallery (used for filters + suggestions).
  const categories = useMemo(
    () =>
      Array.from(
        new Set(gallery.map((item) => item.category).filter(Boolean))
      ).sort(),
    [gallery]
  );

  const resetUpload = () => {
    setTitle("");
    setCategory("");
    setSortOrder(0);
    setIsPublished(true);
    setSelectedFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCloseUpload = () => {
    if (uploading) return;

    setShowUpload(false);
    resetUpload();
  };

  const handleFileChange = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    setSelectedFile(file);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim() || !category.trim() || uploading) return;

    // try/catch is only needed here because the Cloudinary upload is a plain
    // async call, not a mutation.
    let uploaded: Awaited<ReturnType<typeof imageUpload>>;

    try {
      setUploadingFile(true);
      uploaded = await imageUpload(selectedFile);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
      return;
    } finally {
      setUploadingFile(false);
    }

    createImage.mutate(
      {
        title: title.trim(),
        imageUrl: uploaded.secureUrl,
        imagePublicId: uploaded.publicId,
        category: normalizeCategory(category),
        sortOrder,
        isPublished,
      },
      {
        onSuccess: () => {
          setShowUpload(false);
          resetUpload();
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    if (deleteImage.isPending) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this gallery image?"
    );

    if (!confirmed) return;

    deleteImage.mutate(id);
  };

  const filteredGallery = gallery.filter((item) => {
    const matchesSearch = item.title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="  px-5 py-8 md:px-8 lg:px-10">
      <div className="">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#E2D8E8]">
              Visual Archive
            </p>

            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1C1917] md:text-4xl">
              Gallery
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#78716C]">
              Curate the craftsmanship, process, and finished work behind
              Signature By Sarah.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl brown-button px-5 text-sm font-medium text-white transition-colors hover:bg-[#744C31] md:w-auto"
          >
            <Plus size={17} />
            Add Image
          </button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            label="Total Images"
            value={gallery.length}
          />

          <StatCard
            label="Published"
            value={gallery.filter((item) => item.isPublished).length}
          />

          <StatCard
            label="Hidden"
            value={gallery.filter((item) => !item.isPublished).length}
          />

          <StatCard
            label="Categories"
            value={categories.length}
          />
        </div>

        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <CategoryFilter
              active={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
            >
              All
            </CategoryFilter>

            {categories.map((item) => (
              <CategoryFilter
                key={item}
                active={activeCategory === item}
                onClick={() => setActiveCategory(item)}
              >
                {formatCategory(item)}
              </CategoryFilter>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8A29E]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gallery..."
              className="h-10 w-full rounded-xl border border-[#E7E2DC] bg-white pl-9 pr-3 text-sm text-[#1C1917] outline-none transition focus:border-[#E2D8E8]"
            />
          </div>
        </div>

        {/* Gallery */}
        {loading ? (
          <GallerySkeleton />
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h3 className="font-semibold text-red-900">
              Unable to load the gallery
            </h3>

            <p className="mt-1 text-sm text-red-700">
              Something went wrong while loading your images. Please try again.
            </p>
          </div>
        ) : filteredGallery.length === 0 ? (
          <EmptyGallery onAdd={() => setShowUpload(true)} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredGallery.map((item) => (
              <GalleryCard
                key={item.id}
                item={item}
                deleting={
                  deleteImage.isPending && deleteImage.variables === item.id
                }
                onDelete={() => handleDelete(item.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upload Drawer */}
      {showUpload && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={handleCloseUpload}
          />

          <div className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-[#EDE9E4] px-6 py-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E2D8E8]">
                  Gallery
                </p>

                <h2 className="mt-1 text-xl font-semibold text-[#1C1917]">
                  Add new image
                </h2>
              </div>

              <button
                type="button"
                disabled={uploading}
                onClick={handleCloseUpload}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E2DC] text-[#78716C] transition hover:bg-[#F8F6F2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            {/* Drawer body */}
            <div className="flex-1 overflow-y-auto px-6 py-7">
              <div className="space-y-6">
                {/* Image upload */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                    Gallery Image
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0])
                    }
                  />

                  {previewUrl ? (
                    <div className="group relative overflow-hidden rounded-2xl border border-[#E7E2DC] bg-[#F8F6F2]">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="h-72 w-full object-cover"
                      />

                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);

                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed"
                      >
                        <X size={16} />
                      </button>

                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10">
                        <p className="truncate text-xs text-white/80">
                          {selectedFile?.name}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-72 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#CFC7BF] bg-[#FAF9F7] px-6 text-center transition hover:border-[#E2D8E8] hover:bg-[#F8F6F2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2D8E8]/10 text-[#E2D8E8]">
                        <ImagePlus size={25} strokeWidth={1.6} />
                      </div>

                      <p className="text-sm font-medium text-[#1C1917]">
                        Drop your image here
                      </p>

                      <p className="mt-1 text-xs text-[#A8A29E]">
                        or click to browse from your computer
                      </p>

                      <span className="mt-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#78716C] shadow-sm">
                        JPG · PNG · WEBP
                      </span>
                    </button>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                    Image Title
                  </label>

                  <input
                    value={title}
                    disabled={uploading}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Hand stitching in the workshop"
                    className="h-11 w-full rounded-xl border border-[#E7E2DC] bg-white px-3 text-sm text-[#1C1917] outline-none placeholder:text-[#A8A29E] focus:border-[#E2D8E8] focus:ring-2 focus:ring-[#E2D8E8]/10 disabled:opacity-60"
                  />
                </div>

                {/* Category (free text, with suggestions from existing categories) */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                    Category
                  </label>

                  <input
                    list="gallery-categories"
                    value={category}
                    disabled={uploading}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Workshop"
                    className="h-11 w-full rounded-xl border border-[#E7E2DC] bg-white px-3 text-sm text-[#1C1917] outline-none placeholder:text-[#A8A29E] focus:border-[#E2D8E8] focus:ring-2 focus:ring-[#E2D8E8]/10 disabled:opacity-60"
                  />

                  <datalist id="gallery-categories">
                    {categories.map((item) => (
                      <option key={item} value={formatCategory(item)} />
                    ))}
                  </datalist>

                  <p className="mt-1.5 text-xs text-[#A8A29E]">
                    Pick an existing category or type a new one.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Sort order */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                      Sort Order
                    </label>

                    <input
                      type="number"
                      min={0}
                      value={sortOrder}
                      disabled={uploading}
                      onChange={(e) =>
                        setSortOrder(Number(e.target.value))
                      }
                      className="h-11 w-full rounded-xl border border-[#E7E2DC] bg-white px-3 text-sm text-[#1C1917] outline-none focus:border-[#E2D8E8] disabled:opacity-60"
                    />
                  </div>

                  {/* Published */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                      Visibility
                    </label>

                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => setIsPublished((value) => !value)}
                      className={`flex h-11 w-full items-center justify-between rounded-xl border px-3 text-sm transition ${
                        isPublished
                          ? "border-[#E2D8E8]/30 bg-[#E2D8E8]/5 text-[#E2D8E8]"
                          : "border-[#E7E2DC] bg-white text-[#78716C]"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      <span>
                        {isPublished ? "Published" : "Hidden"}
                      </span>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          isPublished
                            ? "bg-[#E2D8E8] text-white"
                            : "bg-[#E7E2DC]"
                        }`}
                      >
                        {isPublished && <Check size={12} />}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-[#EDE9E4] bg-white px-6 py-5">
              <button
                type="button"
                disabled={
                  uploading || !selectedFile || !title.trim() || !category.trim()
                }
                onClick={handleUpload}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E2D8E8] text-sm font-medium text-white transition hover:bg-[#744C31] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    {uploadingFile ? "Uploading image..." : "Saving..."}
                  </>
                ) : (
                  <>
                    <Upload size={17} />
                    Add to Gallery
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default GalleryPage;
