// Read-only GitHub Pages build. No Tauri import may reach this file's graph.
import type { ProgressDoc } from "../model/progress";
import type { Platform } from "./types";

export const platform: Platform = {
  kind: "web",
  loadProgress: async () => {
    const res = await fetch(`${import.meta.env.BASE_URL}progress.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`progress.json: HTTP ${res.status}`);
    return (await res.json()) as ProgressDoc;
  },
  desktop: null,
};
