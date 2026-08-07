import type { CamperRecord } from "@/types/camperRecord";

const KEY = "camper-project";

export function loadCampers(): CamperRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const json = localStorage.getItem(KEY);

    if (!json) {
      return [];
    }

    return JSON.parse(json) as CamperRecord[];
  } catch {
    return [];
  }
}

export function saveCampers(
  campers: CamperRecord[],
) {
  localStorage.setItem(
    KEY,
    JSON.stringify(campers),
  );
}

export function addCamper(
  camper: CamperRecord,
) {
  const all = loadCampers();

  all.unshift(camper);

  saveCampers(all);
}

export function updateCamper(
  id: string,
  changes: Partial<CamperRecord>,
) {
  const all = loadCampers();

  const updated = all.map((camper) =>
    camper.id === id
      ? {
          ...camper,
          ...changes,
          updatedAt: new Date().toISOString(),
        }
      : camper,
  );

  saveCampers(updated);

  return updated;
}

export function deleteCamper(id: string) {
  const updated = loadCampers().filter(
    (camper) => camper.id !== id,
  );

  saveCampers(updated);

  return updated;
}
