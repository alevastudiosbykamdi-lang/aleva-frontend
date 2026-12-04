import type { ColumnDef } from "@tanstack/react-table";
import ImagePreview from "@/components/shared/ImagePreview";
import { truncateText } from "@/lib/utils/truncateText";
import type { StudioService } from "@/api/requests/services";
import ServiceActions from "@/pages/admins/website/home/Services/Actions";

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

const empty = <span className="text-[#b3a697]">—</span>;

export const getServiceColumns = (
  onEdit: (service: StudioService) => void
): ColumnDef<StudioService>[] => [
  {
    accessorKey: "coverImageUrl",
    header: "Cover",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <ImagePreview src={row.original.coverImageUrl ?? ""} />
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: "Service",
    cell: ({ row }) => (
      <div className="max-w-56">
        <p className="truncate font-medium">
          {truncateText(row.original.name ?? "", 28)}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-[#887a6d]">
          /{row.original.slug}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "startingPrice",
    header: "From",
    cell: ({ row }) =>
      row.original.startingPrice !== null ? (
        <span className="font-serif text-[15px]">
          {formatPrice(row.original.startingPrice)}
        </span>
      ) : (
        empty
      ),
  },
  {
    accessorKey: "durationMinutes",
    header: "Duration",
    cell: ({ row }) =>
      row.original.durationMinutes !== null
        ? `${row.original.durationMinutes} min`
        : empty,
  },
  {
    accessorKey: "estimatedPhotoCount",
    header: "Photos",
    cell: ({ row }) =>
      row.original.estimatedPhotoCount !== null
        ? row.original.estimatedPhotoCount
        : empty,
  },
  {
    accessorKey: "sortOrder",
    header: "Order",
    cell: ({ row }) => (
      <span className="text-[#887a6d]">{row.original.sortOrder}</span>
    ),
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <span
        className={`inline-block border px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider ${
          row.original.isActive
            ? "border-[#6f7c62]/30 bg-[#6f7c62]/10 text-[#566348]"
            : "border-[#d5c8b7] bg-white/50 text-[#887a6d]"
        }`}
      >
        {row.original.isActive ? "Active" : "Inactive"}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <ServiceActions service={row.original} onEdit={onEdit} />
      </div>
    ),
  },
];