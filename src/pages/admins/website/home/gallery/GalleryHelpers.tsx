import type { GalleryImage } from "@/types";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";


export const normalizeCategory = (value: string) =>
  value.trim().toLowerCase().replace(/[\s-]+/g, "_");

export const formatCategory = (value: string) =>
  value.replace(/[_-]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

export const StatCard = ({
  label,
  value,
}: {
  label: string;
  value: number;
}) => {
  return (
    <div className="rounded-2xl brown-card p-4 md:p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A8A29E]">
        {label}
      </p>

      <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1C1917]">
        {value}
      </p>
    </div>
  );
};

export const CategoryFilter = ({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 cursor-pointer rounded-full px-4 text-xs font-medium transition ${
        active
          ? "bg-[#1C1917] text-white"
          : "border border-[#E7E2DC] bg-white text-[#78716C] hover:border-[#CFC7BF] hover:text-[#1C1917]"
      }`}
    >
      {children}
    </button>
  );
};

export const GalleryCard = ({
  item,
  deleting,
  onDelete,
}: {
  item: GalleryImage;
  deleting: boolean;
  onDelete: () => void;
}) => {
  return (
    <div className="group overflow-hidden rounded-2xl border border-[#E7E2DC] bg-white">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F1EEEA]">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#1C1917] shadow-sm backdrop-blur">
            {formatCategory(item.category)}
          </span>

          <button
            type="button"
            disabled={deleting}
            onClick={onDelete}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#78716C] opacity-0 shadow-sm backdrop-blur transition hover:text-red-600 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
          </button>
        </div>

        {!item.isPublished && (
          <div className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">
            Hidden
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[#1C1917]">
              {item.title}
            </h3>

            <p className="mt-1 text-xs text-[#A8A29E]">
              Order {item.sortOrder}
            </p>
          </div>

          <div
            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
              item.isPublished
                ? "bg-emerald-500"
                : "bg-[#D6D3D1]"
            }`}
          />
        </div>
      </div>
    </div>
  );
};

export const GallerySkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#E7E2DC] bg-white"
        >
          <div className="aspect-[4/5] animate-pulse bg-[#EDE9E4]" />

          <div className="space-y-2 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#EDE9E4]" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#F1EEEA]" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const EmptyGallery = ({ onAdd }: { onAdd: () => void }) => {
  return (
    <div className="brown-card px-6 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F8F6F2] text-[#E2D8E8]">
        <ImagePlus size={28} strokeWidth={1.5} />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-[#1C1917]">
        Your gallery is empty
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#78716C]">
        Start building the visual archive by adding your first
        craftsmanship or completed-work image.
      </p>

      <button
        type="button"
        onClick={onAdd}
        className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2  text-sm font-medium text-white transition brown-button"
      >
        <Plus size={16} />
        Add First Image
      </button>
    </div>
  );
};
