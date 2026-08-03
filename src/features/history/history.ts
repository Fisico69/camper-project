import { loadCampers } from "@/storage/localStorage";

export function getHistory() {

    return loadCampers();

}