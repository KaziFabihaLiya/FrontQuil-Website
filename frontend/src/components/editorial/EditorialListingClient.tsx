"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FilterBar, type FilterGroup } from "@/components/editorial/FilterBar";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { EmptyState } from "@/components/editorial/EmptyState";
import { Pagination } from "@/components/editorial/Pagination";
import { getArticles } from "@/lib/api";
import type { EditorialItem, EditorialSection } from "@/types/editorial";

interface FilterDefinition {
  key: string;
  label: string;
  options: { label: string; value: string }[];
}

interface EditorialListingClientProps {
  section: EditorialSection;
  filterDefinitions: FilterDefinition[];
  initialItems: EditorialItem[];
  initialCount: number;
}

const PAGE_SIZE = 12;

export function EditorialListingClient({
  section,
  filterDefinitions,
  initialItems,
  initialCount,
}: EditorialListingClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<EditorialItem[]>(initialItems);
  const [totalCount, setTotalCount] = useState<number>(initialCount);
  const [loading, setLoading] = useState(false);

  const currentPage = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const groups: FilterGroup[] = filterDefinitions.map((def) => ({
    ...def,
    selectedValue: searchParams.get(def.key) ?? "",
  }));

  const hasActiveFilters = groups.some((g) => g.selectedValue !== "");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const res = await getArticles({
        section,
        content_type: searchParams.get("content_type") ?? undefined,
        topic: searchParams.get("topic") ?? undefined,
        journey_type: searchParams.get("journey_type") ?? undefined,
        geography: searchParams.get("geography") ?? undefined,
        language: searchParams.get("language") ?? undefined,
        page: currentPage,
      });
      if (!active) return;
      setItems(res.results);
      setTotalCount(res.count);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [section, searchParams, currentPage]);

  function updateQuery(nextParams: URLSearchParams) {
    const qs = nextParams.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleFilterChange(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.delete("page");
    updateQuery(next);
  }

  function handleClearAll() {
    router.push(pathname, { scroll: false });
  }

  function handlePageChange(page: number) {
    const next = new URLSearchParams(searchParams.toString());
    if (page > 1) {
      next.set("page", String(page));
    } else {
      next.delete("page");
    }
    updateQuery(next);
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-8">
      <FilterBar
        groups={groups}
        onChange={handleFilterChange}
        onClearAll={handleClearAll}
        hasActiveFilters={hasActiveFilters}
      />

      {loading ? (
        <div
          aria-live="polite"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-lg border border-border bg-surface-soft"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ArticleCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <EmptyState
          title="No matching items found"
          description={
            hasActiveFilters
              ? "No published content matches the selected filters. Try clearing filters to view all items."
              : "No published items are available in this section yet."
          }
          actionLabel={hasActiveFilters ? "Clear filters" : "Share a pitch"}
          actionHref={hasActiveFilters ? undefined : "/contributors"}
          onAction={hasActiveFilters ? handleClearAll : undefined}
        />
      )}
    </div>
  );
}
