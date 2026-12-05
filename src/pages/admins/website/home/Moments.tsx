import { useState } from "react";
import {
  AlertCircle,
  ImageIcon,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useCreateLatestCollectionCategory,
  useDeleteLatestCollectionOption,
  useLatestCollectionCategory,
} from "@/hooks/use-customization";
import type { CustomizationOption } from "@/api/requests/customization";
import PageTitle from "@/components/shared/PageTitle";
import MomentsDrawer from "../drawer/MomentsDrawer";

const MomentsPage = () => {
  const { category, isLoading, isError } = useLatestCollectionCategory({
    slug: "Moments",
    name: "Moments",
  });
  const createCategory = useCreateLatestCollectionCategory({
    slug: "Moments",
    name: "Moments",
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
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        </div>

        <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] md:grid-cols-4">
          <div className="col-span-2 row-span-2 animate-pulse rounded-2xl bg-muted" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl bg-muted" />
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
              Unable to load Moments
            </h2>
            <p className="mt-1 text-sm text-red-700">
              Something went wrong while loading Moments.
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

          <h2 className="mt-6 text-lg font-semibold">Create Moments</h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Create the Moments section to showcase your images on the homepage
            of your storefront.
          </p>

          <button
            type="button"
            onClick={() => createCategory.mutate()}
            disabled={createCategory.isPending}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} aria-hidden />
            {createCategory.isPending ? "Creating..." : "Create Moments"}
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
            <PageTitle title={"Moments Page"} />

            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Manage the Moments carousel showing different images.
            </p>

            {total > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{total}</span>{" "}
                {total === 1 ? "moment" : "moments"} ·{" "}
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
            Add Moments Item
          </button>
        </div>

        {total === 0 ? (
          /* Empty */
          <div className="brown-card flex min-h-[420px] flex-col items-center justify-center rounded-2xl px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ImageIcon size={26} strokeWidth={1.5} aria-hidden />
            </span>

            <h2 className="mt-6 text-lg font-semibold">
              No Moments items yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Add an image to start displaying content in the Moments section.
            </p>

            <button
              onClick={handleOpenCreate}
              className="brown-button mt-7 inline-flex items-center gap-2"
            >
              <Plus size={16} aria-hidden />
              Add Moments Item
            </button>
          </div>
        ) : (
          /* Mosaic wall */
          <div className="grid auto-rows-[11rem] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[14rem] md:grid-cols-4 md:gap-4 lg:auto-rows-[16rem]">
            {options.map((item, index) => {
              const isActive = item.status === "active";
              const featured = index === 0;
              const isDeleting =
                deleteCategory.isPending &&
                deleteCategory.variables === item.id;

              return (
                <article
                  key={item.id}
                  className={`relative overflow-hidden rounded-2xl bg-muted ${
                    featured ? "col-span-2 row-span-2" : ""
                  }`}
                >
                  {/* Image */}
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className={`absolute inset-0 h-full w-full object-cover ${
                        isActive ? "" : "opacity-70 grayscale"
                      }`}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <ImageIcon size={28} strokeWidth={1.5} aria-hidden />
                      <span className="text-xs">No image</span>
                    </div>
                  )}

                  {/* Readability gradients */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

                  {/* Top left: status + order */}
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-medium backdrop-blur ${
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

                    <span className="rounded-full bg-black/55 px-2 py-1 text-[0.7rem] font-medium tabular-nums text-white backdrop-blur">
                      #{item.sortOrder}
                    </span>
                  </div>

                  {/* Top right: actions */}
                  <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur transition hover:bg-white"
                    >
                      <Pencil size={14} aria-hidden />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={isDeleting}
                      aria-label={`Delete ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm backdrop-blur transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isDeleting ? (
                        <span
                          aria-hidden
                          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-600 border-t-transparent"
                        />
                      ) : (
                        <Trash2 size={14} aria-hidden />
                      )}
                    </button>
                  </div>

                  {/* Caption */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                    <h3
                      className={`truncate font-semibold text-white ${
                        featured ? "text-xl sm:text-2xl" : "text-sm sm:text-base"
                      }`}
                    >
                      {item.name}
                    </h3>

                    {item.description && (
                      <p
                        className={`mt-1 text-white/80 ${
                          featured
                            ? "line-clamp-2 text-sm leading-6"
                            : "line-clamp-1 text-xs"
                        }`}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}

            {/* Add tile */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="group flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-muted-foreground/25 text-muted-foreground transition hover:border-foreground/40 hover:bg-muted/40 hover:text-foreground"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted transition group-hover:bg-background">
                <Plus size={22} aria-hidden />
              </span>
              <span className="text-sm font-medium">Add Moments Item</span>
            </button>
          </div>
        )}

        {/* Drawer */}
        <MomentsDrawer
          open={isDrawerOpen}
          onOpenChange={(open) => {
            setIsDrawerOpen(open);
            if (!open) {
              setSelectedOption(null);
            }
          }}
          option={selectedOption}
          onSaved={handleSaved}
          category={category}
        />
      </div>
    </div>
  );
};

export default MomentsPage;