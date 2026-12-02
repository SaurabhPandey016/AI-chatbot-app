"use client";

import { useSyncExternalStore } from "react";

const subscribeToYear = (): (() => void) => () => {};
const getCurrentYear = (): number => new Date().getFullYear();
const getServerYear = (): null => null;

export function CurrentYear() {
  const year = useSyncExternalStore(
    subscribeToYear,
    getCurrentYear,
    getServerYear,
  );

  return year;
}
