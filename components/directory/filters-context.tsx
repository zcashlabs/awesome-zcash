"use client";

import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DEFAULT_FILTERS, filtersFromParams, filtersToSearch, type Filters } from "./filters";

interface FiltersCtx {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  update: (patch: Partial<Filters>) => void;
  reset: () => void;
}

const Ctx = createContext<FiltersCtx | null>(null);

export function useFilters() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFilters must be used inside <FiltersProvider>");
  return ctx;
}

/**
 * Holds the directory filters for the home page (hero search and directory share them)
 * and keeps them in sync with the URL: ?q=, ?category=, ?tags=a,b, ?status=.
 */
export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  // Do not write the URL until it has been read, or a shared link would be wiped.
  const urlRead = useRef(false);

  const applyFromUrl = useCallback((f: Filters) => {
    urlRead.current = true;
    setFilters(f);
  }, []);

  useEffect(() => {
    if (!urlRead.current) return;
    const next = `${location.pathname}${filtersToSearch(filters)}${location.hash}`;
    if (next !== `${location.pathname}${location.search}${location.hash}`) {
      window.history.replaceState(null, "", next);
    }
  }, [filters]);

  const value = useMemo<FiltersCtx>(
    () => ({
      filters,
      setFilters,
      update: (patch) => setFilters((f) => ({ ...f, ...patch })),
      reset: () => setFilters({ ...DEFAULT_FILTERS }),
    }),
    [filters],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <FiltersFromUrl onRead={applyFromUrl} />
      </Suspense>
    </Ctx.Provider>
  );
}

/** Reads the query string once on load. Uses useSearchParams, so it sits inside <Suspense>. */
function FiltersFromUrl({ onRead }: { onRead: (f: Filters) => void }) {
  const params = useSearchParams();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    onRead(filtersFromParams(params));
  }, [onRead, params]);
  return null;
}
