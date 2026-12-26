"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MenuCard } from "./menu-card";
import { EmptyState, ErrorState, MenuGridSkeleton } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeConnection, useRealtimeRefresh } from "@/hooks/use-realtime";
import { CATEGORIES } from "@/constants";
import { Reveal } from "@/components/shared/reveal";
import type { MenuListResponse } from "@/types";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

/** Canonical filter query string — the single source for URL writes/reads. */
function buildFilterQs(v: { search: string; category: string; location: string; sort: string }): string {
  const params = new URLSearchParams();
  if (v.search) params.set("search", v.search);
  if (v.category !== "all") params.set("category", v.category);
  if (v.location) params.set("location", v.location);
  if (v.sort !== "newest") params.set("sort", v.sort);
  return params.toString();
}

export function BrowseMenuClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [locationInput, setLocationInput] = useState(searchParams.get("location") ?? "");
  const [sort, setSort] = useState<string>(searchParams.get("sort") ?? "newest");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<MenuListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "all") params.set("category", category);
    if (location) params.set("location", location);
    if (sort === "price-asc") { params.set("sortBy", "price"); params.set("sortOrder", "asc"); }
    else if (sort === "price-desc") { params.set("sortBy", "price"); params.set("sortOrder", "desc"); }
    else { params.set("sortBy", "createdAt"); params.set("sortOrder", "desc"); }
    params.set("page", String(page));
    params.set("limit", "12");
    return params.toString();
  }, [search, category, location, sort, page]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get<MenuListResponse>(`/menu?${queryString}`, false);
      setData(result);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load the menu.");
      setData(null);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, reloadKey]);

  useEffect(() => { void load(); }, [load]);
  useRealtimeConnection();
  useRealtimeRefresh(load);

  // URL-derived filter values (validated against the known constants).
  const urlSearch = searchParams.get("search") ?? "";
  const urlLocation = searchParams.get("location") ?? "";
  const rawCategory = searchParams.get("category") ?? "all";
  const urlCategory = rawCategory === "all" || (CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "all";
  const rawSort = searchParams.get("sort") ?? "newest";
  const urlSort = SORTS.some((s) => s.value === rawSort) ? rawSort : "newest";
  const urlCanonical = buildFilterQs({ search: urlSearch, category: urlCategory, location: urlLocation, sort: urlSort });

  // Reflect filters in the URL (shareable, refresh-safe). Our own writes are
  // remembered so the sync effect below can tell them apart from external
  // navigation (category links, back/forward).
  const writtenQsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const qs = buildFilterQs({ search, category, location, sort });
    if (qs === urlCanonical) return;
    writtenQsRef.current.add(qs);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [search, category, location, sort, pathname, router, urlCanonical]);

  // Sync state ONLY when the URL itself changes externally. This effect is
  // keyed solely on the URL canonical string — never on filter state — so a
  // state change whose reflect-write hasn't landed yet can never be reverted
  // by comparing against the stale URL. Echoes of our own writes are
  // consumed from writtenQsRef and ignored.
  const prevUrlCanonicalRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevUrlCanonicalRef.current === null) {
      prevUrlCanonicalRef.current = urlCanonical;
      return;
    }
    if (prevUrlCanonicalRef.current === urlCanonical) return;
    prevUrlCanonicalRef.current = urlCanonical;
    if (writtenQsRef.current.has(urlCanonical)) {
      writtenQsRef.current.delete(urlCanonical);
      return;
    }
    writtenQsRef.current.clear();
    setSearch(urlSearch);
    setSearchInput(urlSearch);
    setLocation(urlLocation);
    setLocationInput(urlLocation);
    setCategory(urlCategory);
    setSort(urlSort);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlCanonical]);

  // Live search: apply typed text (debounced) so results update while typing;
  // the form submit below still applies immediately on Enter/Search click.
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchInput.trim();
      const nextLocation = locationInput.trim();
      if (nextSearch !== search) { setSearch(nextSearch); setPage(1); }
      if (nextLocation !== location) { setLocation(nextLocation); setPage(1); }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, locationInput, search, location]);

  function applySearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setLocation(locationInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setSearchInput(""); setSearch("");
    setLocationInput(""); setLocation("");
    setCategory("all"); setSort("newest"); setPage(1);
  }

  const hasFilters = Boolean(search || location || category !== "all" || sort !== "newest");

  return (
    <div>
      <Reveal delay={0.05}>
      <form onSubmit={applySearch} className="rounded-xl border bg-card p-4 shadow-sm" aria-label="Search and filter menu">
        <div className="grid gap-4 md:grid-cols-[1fr_220px_220px_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="menu-search">Search pizzas</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="menu-search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="e.g. Margherita" className="pl-9" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="menu-location">Location</Label>
            <Input id="menu-location" value={locationInput} onChange={(e) => setLocationInput(e.target.value)} placeholder="e.g. Dhaka" />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
              <SelectTrigger aria-label="Category"><SelectValue placeholder="All categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <Button type="submit" className="h-11"><Search className="h-4 w-4" /> Search</Button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="menu-sort" className="text-sm text-muted-foreground">Sort</Label>
            <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
              <SelectTrigger id="menu-sort" className="w-[200px]" aria-label="Sort menu">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {hasFilters && (
            <>
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {search && <Badge variant="secondary">“{search}”</Badge>}
              {location && <Badge variant="secondary">{location}</Badge>}
              {category !== "all" && <Badge variant="secondary">{category}</Badge>}
              <Button type="button" variant="ghost" size="sm" onClick={clearFilters}><X className="h-3.5 w-3.5" /> Clear filters</Button>
            </>
          )}
        </div>
      </form>
      </Reveal>

      <div className="mt-8" aria-live="polite">
        {loading ? (
          <MenuGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            title="No pizzas found"
            description="No approved menu items match your filters. Try a different search, category or location."
            actionHref="/browse-menu"
            actionLabel="Clear filters"
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{data.total} item{data.total === 1 ? "" : "s"} found</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.items.map((item, i) => <MenuCard key={item._id} item={item} index={i} />)}
            </div>
            {data.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span className="text-sm">Page {data.page} of {data.totalPages}</span>
                <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
      <span className="hidden">{reloadKey}</span>
    </div>
  );
}
