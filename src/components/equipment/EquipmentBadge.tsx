import {
  CircleDot,
  type LucideIcon,
} from "lucide-react";

type Props = {
  label: string;
  icon?: LucideIcon;
};

export default function EquipmentBadge({
  label,
  icon: Icon = CircleDot,
}: Props) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm">
      <Icon
        size={16}
        strokeWidth={1.8}
        className="shrink-0 text-slate-500"
        aria-hidden="true"
      />

      <span>{label}</span>
    </div>
  );
}
