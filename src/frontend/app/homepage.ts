import snapshot from "../../shared/homepage.json";
import { getJSON, loadData } from "./api";

export type Homepage = typeof snapshot;

export function fetchHomepage(origin: string) {
  return getJSON<Homepage>(origin, "/api/homepage");
}

export function loadHomepage() {
  return loadData(fetchHomepage, () => snapshot);
}
