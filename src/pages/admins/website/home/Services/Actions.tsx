import { useUpdateStudioService, type StudioService } from "@/api/requests/services";
import { Eye, EyeOff, MoreHorizontal, Pencil } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ServiceActionsProps {
  service: StudioService;
  onEdit: (service: StudioService) => void;
}

const ServiceActions = ({ service, onEdit }: ServiceActionsProps) => {
  const updateService = useUpdateStudioService();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex size-8 items-center justify-center border border-[#d5c8b7] text-[#887a6d] transition hover:bg-white hover:text-[#2c2825]"
        >
          <MoreHorizontal size={16} />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-44 rounded-none border-[#ddd4c5] bg-[#faf8f4] p-1 shadow-md"
      >
        <DropdownMenuItem
          onSelect={() => onEdit(service)}
          className="cursor-pointer gap-2 rounded-none text-xs focus:bg-[#eee8de]"
        >
          <Pencil size={13} />
          Edit service
        </DropdownMenuItem>

        <DropdownMenuItem
          disabled={updateService.isPending}
          onSelect={() =>
            updateService.mutate({
              id: service.id,
              payload: { isActive: !service.isActive },
            })
          }
          className="cursor-pointer gap-2 rounded-none text-xs focus:bg-[#eee8de]"
        >
          {service.isActive ? (
            <EyeOff size={13} />
          ) : (
            <Eye size={13} />
          )}
          {service.isActive ? "Deactivate" : "Activate"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ServiceActions;