import { useSyncExternalStore } from "react";

const subscribe = () => () => null;

const getSnapshot = () => true;

const getServerSnapshot = () => false;

/** Returns false in static HTML and while React takes it over, then true. */
export const useHydrated = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
