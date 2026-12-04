import { formatNumber } from "@/utils/admin/helpers";

const CustomTooltip = ({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  format?: (value: number) => string;
}) => {
  if (!active || !payload?.length) return null;

  const value = payload[0].value as number;

  return (
    <div className="border border-[#d8cdbd] bg-[#fffaf3] px-4 py-3 shadow-[0_18px_55px_rgba(44,40,37,.14)]">
      <p className="text-xs font-medium text-[#2c2825]">
        {label ?? payload[0].name}
      </p>
      <p className="mt-1 text-xs text-[#796f65]">
        {format ? format(value) : formatNumber(value)}
      </p>
    </div>
  );
};

export default CustomTooltip