import EquipmentBadge from "./EquipmentBadge";
import { equipmentIcons } from "./equipmentIcons";

type Props = {
  accessories: string[];
};

export default function EquipmentGrid({
  accessories,
}: Props) {
  if (accessories.length === 0) {
    return (
      <p className="mt-2 text-slate-600">
        Nessun accessorio rilevato
      </p>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {accessories.map((accessory) => (
        <EquipmentBadge
          key={accessory}
          label={accessory}
          icon={findEquipmentIcon(accessory)}
        />
      ))}
    </div>
  );
}

function findEquipmentIcon(accessory: string) {
  const exactIcon = equipmentIcons[accessory];

  if (exactIcon) {
    return exactIcon;
  }

  const normalizedAccessory = accessory.toLowerCase();

  const matchedEntry = Object.entries(
    equipmentIcons,
  ).find(([label]) =>
    normalizedAccessory.includes(
      label.toLowerCase(),
    ),
  );

  return matchedEntry?.[1];
}
