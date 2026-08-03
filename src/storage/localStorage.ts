import type { CamperRecord } from "@/types/camperRecord";

const KEY = "camper-project";

export function loadCampers(): CamperRecord[] {

  if (typeof window === "undefined") {
    return [];
  }

  const json = localStorage.getItem(KEY);

  if (!json) {
    return [];
  }

  return JSON.parse(json);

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