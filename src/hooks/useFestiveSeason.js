"use client";

import { useSyncExternalStore } from "react";
import { FESTIVE_SEASONS, getFestiveSeason } from "@/config/festive";

const PREVIEW_KEY = "tb-festive-preview";

let clientSeason;

function readPreview() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("festive");
    if (fromUrl === "auto") {
      sessionStorage.removeItem(PREVIEW_KEY);
      return null;
    }
    if (fromUrl) {
      sessionStorage.setItem(PREVIEW_KEY, fromUrl);
      return fromUrl;
    }
    return sessionStorage.getItem(PREVIEW_KEY);
  } catch {
    return null;
  }
}

function getClientSeason() {
  if (clientSeason !== undefined) return clientSeason;
  const preview = readPreview();
  if (preview === "off") clientSeason = null;
  else if (FESTIVE_SEASONS.includes(preview)) clientSeason = preview;
  else clientSeason = getFestiveSeason();
  return clientSeason;
}

const subscribe = () => () => {};

export default function useFestiveSeason(serverSeason = null) {
  return useSyncExternalStore(subscribe, getClientSeason, () => serverSeason);
}
