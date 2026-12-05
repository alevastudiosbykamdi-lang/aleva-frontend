import { useState } from "react";
import {
  AlertCircle,
  ImageIcon,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useCreateLatestCollectionCategory,
  useDeleteLatestCollectionOption,
  useLatestCollectionCategory,
} from "@/hooks/use-customization";
import type { CustomizationOption } from "@/api/requests/customization";
import HeroPageDrawer from "../drawer/HeroPageDrawer";
import PageTitle from "@/components/shared/PageTitle";

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i;

const isVideoUrl = (url: string) =>
  VIDEO_EXT.test(url) || url.includes("/video/upload/");

/* Image / video / placeholder */
const Media = ({
  item,
  className = "",
}: {
  item: CustomizationOption;
  className?: string;
}) => {
  if (!item.imageUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground ${className}`}
      >
        <ImageIcon size={28} strokeWidth={1.5} aria-hidden />
        <span className="text-xs">No image</span>
      </div>
    );
  }

  if (isVideoUrl(item.imageUrl)) {
    return (
      <video
        src={item.imageUrl}
        className={`object-cover ${className}`}
        muted
        loop
        autoPlay
        playsInline
        preload="metadata"
      />
    );
  }

  return (
    <img
      src={item.imageUrl}
      alt={item.name}
      className={`object-cover ${className}`}
    />
  );
};

const HeroPage = () => {
  const { category, isLoading, isError } = useLatestCollectionCategory({
    slug: "Hero",
    name: "Hero",
  });
  const createCategory = useCreateLatestCollectionCategory({
    slug: "Hero",
    name: "Hero",
  });
  const deleteCategory = useDeleteLatestCollectionOption();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedOption, setSelectedOption] =
    useState<CustomizationOption | null>(null);

  const handleDelete = (id: string) => {
    deleteCategory.mutate(id);
  };

  const handleEdit = (item: CustomizationOption) => {
    setSelectedOption(item);
    setIsDrawerOpen(true);
  };

  const handleOpenCreate = () => {
    setSelectedOption(null);
    setIsDrawerOpen(true);
  };

  const handleSaved = () => {
    setIsDrawerOpen(false);
    setSelectedOption(null);
  };

  /* ---------- Loading ---------- */
  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-72 max-w-full animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] animate-pulse rounded-2xl bg-muted"
            />
          ))}
        </div>
      </div>
    );
  }

  /* ---------- Error ---------- */
  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div
          role="alert"
          className="flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-6"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle size={20} aria-hidden />
          </span>
          <div>
            <h2 className="font-semibold text-red-900">
              Unable to load Latest Hero
            </h2>
            <p className="mt-1 text-sm text-red-700">
              Something went wrong while loading the Hero.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- No category yet ---------- */
  if (!category) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="brown-card flex min-h-[420px] flex-col items-center justify-center rounded-2xl px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ImageIcon size={26} strokeWidth={1.5} aria-hidden />
          </span>

          <h2 className="mt-6 text-lg font-semibold">Create Hero Carousels</h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Create the Hero image carousels for the homepage of your
            storefront.
          </p>

          <button
            type="button"
            onClick={() => createCategory.mutate()}
            disabled={createCategory.isPending}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} aria-hidden />
            {createCategory.isPending
              ? "Creating..."
              : "Create Hero Image/Video"}
          </button>
        </div>
      </div>
    );
  }

  const options = category.options;
  const total = options.length;
  const activeCount = options.filter((item) => item.status === "active").length;

  /* ---------- Main ---------- */
  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div>
            <PageTitle title={"Hero Page"} />

            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Manage the hero carousel showing different images.
            </p>

            {total > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{total}</span>{" "}
                {total === 1 ? "item" : "items"} ·{" "}
                <span className="font-medium text-foreground">
                  {activeCount}
                </span>{" "}
                active
              </p>
            )}
          </div>

          <button
            className="brown-button inline-flex shrink-0 items-center justify-center gap-2"
            onClick={handleOpenCreate}
          >
            <Plus size={16} aria-hidden />
            Add Hero Item
          </button>
        </div>

        {total === 0 ? (
          /* Empty */
          <div className="brown-card flex min-h-[420px] flex-col items-center justify-center rounded-2xl px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ImageIcon size={26} strokeWidth={1.5} aria-hidden />
            </span>

            <h2 className="mt-6 text-lg font-semibold">No Hero items yet</h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Add an image to start displaying content in the Latest Hero
              section.
            </p>

            <button
              onClick={handleOpenCreate}
              className="brown-button mt-7 inline-flex items-center gap-2"
            >
              <Plus size={16} aria-hidden />
              Add Hero Item
            </button>
          </div>
        ) : (
          /* Cards */
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {options.map((item) => {
              const isActive = item.status === "active";
              const isDeleting =
                deleteCategory.isPending &&
                deleteCategory.variables === item.id;

              return (
                <article
                  key={item.id}
                  className="brown-card flex flex-col overflow-hidden rounded-2xl"
                >
                  {/* Media */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                    <Media item={item} className="h-full w-full" />

                    <span
                      className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-medium backdrop-blur ${
                        isActive
                          ? "bg-green-100/95 text-green-700"
                          : "bg-white/90 text-muted-foreground"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? "bg-green-600" : "bg-muted-foreground/50"
                        }`}
                      />
                      {isActive ? "Active" : "Inactive"}
                    </span>

                    <span className="absolute right-2.5 top-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[0.7rem] font-medium tabular-nums text-white backdrop-blur">
                      #{item.sortOrder}
                    </span>

                    {item.imageUrl && isVideoUrl(item.imageUrl) && (
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[0.62rem] font-medium uppercase tracking-wide text-white backdrop-blur">
                        <Play size={9} fill="currentColor" aria-hidden />
                        Video
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="truncate font-semibold">{item.name}</h3>

                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(item)}
                        className="gap-1.5"
                      >
                        <Pencil size={13} aria-hidden />
                        Edit
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        disabled={isDeleting}
                        className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={13} aria-hidden />
                        {isDeleting ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Add tile */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="group flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-muted-foreground/25 text-muted-foreground transition hover:border-foreground/40 hover:bg-muted/40 hover:text-foreground"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted transition group-hover:bg-background">
                <Plus size={22} aria-hidden />
              </span>
              <span className="text-sm font-medium">Add Hero Item</span>
            </button>
          </div>
        )}

        {/* Drawer */}
        <HeroPageDrawer
          open={isDrawerOpen}
          onOpenChange={(open) => {
            setIsDrawerOpen(open);

            if (!open) {
              setSelectedOption(null);
            }
          }}
          //   categoryId={category.id}
          option={selectedOption}
          onSaved={handleSaved}
          category={category}
          //   activeLimit={2}
        />
      </div>
    </div>
  );
};

export default HeroPage;