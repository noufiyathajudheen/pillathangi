"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during server render and hydration, true afterwards (for localStorage-backed UI). */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
