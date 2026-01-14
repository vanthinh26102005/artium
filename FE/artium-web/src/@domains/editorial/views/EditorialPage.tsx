import { useMemo, useState } from "react";
import { Metadata } from "@/components/SEO/Metadata";
import { EditorialCard } from "@domains/editorial/components/EditorialCard";
import { EditorialFilterBar } from "@domains/editorial/components/EditorialFilterBar";
import { EditorialHero } from "@domains/editorial/components/EditorialHero";
import {
  EDITORIAL_ITEMS,
  EditorialItem,
} from "@domains/editorial/data/editorials";

/**
 * Build the category list used by the filter bar.
 * - Extracts unique category names from the editorial items.
 * - Prepends an "All" option to represent no category filtering.
 */
const getCategories = (items: EditorialItem[]) => {
  const unique = Array.from(new Set(items.map((item) => item.category)));
  return ["All", ...unique];
};

/**
 * Returns true if an item matches the user's free-text query.
 * Matches against title, excerpt, and tags (case-insensitive).
 * Empty/whitespace queries are treated as "match all".
 */
const matchesQuery = (item: EditorialItem, query: string) => {
  if (!query.trim()) {
    return true;
  }

  const normalized = query.toLowerCase();
  return (
    item.title.toLowerCase().includes(normalized) ||
    item.excerpt.toLowerCase().includes(normalized) ||
    item.tags.some((tag) => tag.toLowerCase().includes(normalized))
  );
};

/**
 * Formats an ISO date string into a short, readable label for the UI.
 * Example output: "Jan 14" (en-US locale).
 */
const formatShortDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(value)
  );

/**
 * Compact card used in the right sidebar "Latest dispatches" list.
 * Shows category badge, publish date, title, and a 2-line excerpt preview.
 */
const SidebarCard = ({ item }: { item: EditorialItem }) => {
  return (
    <li className="group rounded-xl border border-slate-200 bg-white/70 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(15,23,42,0.1)]">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
          {item.category}
        </span>
        <span className="text-xs font-semibold text-slate-500">
          {formatShortDate(item.publishedAt)}
        </span>
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
        {item.title}
      </p>
      <p
        className="mt-2 text-sm text-slate-600"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {item.excerpt}
      </p>
    </li>
  );
};

/**
 * Editorial landing page.
 * Responsibilities:
 * - Choose a featured editorial (hero).
 * - Build category options for filtering.
 * - Filter editorials by category + search query.
 * - Populate sidebar items from filtered results (fallback to recent items).
 */
export const EditorialPage = () => {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(() => getCategories(EDITORIAL_ITEMS), []);
  const featured = useMemo(
    () => EDITORIAL_ITEMS.find((item) => item.featured) ?? EDITORIAL_ITEMS[0],
    []
  );
  const heroItems = useMemo(() => {
    const rest = EDITORIAL_ITEMS.filter((item) => item.id !== featured.id);
    return [featured, ...rest].slice(0, 5);
  }, [featured]);

  const filteredEditorials = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id).filter(
      (item) => {
        const matchesCategory =
          activeCategory === "All" ? true : item.category === activeCategory;
        return matchesCategory && matchesQuery(item, searchQuery);
      }
    );
  }, [activeCategory, searchQuery, featured.id]);

  const sidebarItems = useMemo(() => {
    if (filteredEditorials.length > 0) {
      return filteredEditorials.slice(0, 4);
    }
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id).slice(
      0,
      4
    );
  }, [filteredEditorials, featured.id]);

  return (
    <>
      <Metadata
        title="Editorial | Artium"
        description="Artium editorials on market moves, galleries, and studio visits."
      />

      <div className="pb-12 lg:pb-16">
        <div className="relative left-1/2 right-1/2 w-screen -translate-x-1/2">
          <EditorialHero items={heroItems} />
        </div>

        <div className="mt-10 space-y-8">
          <EditorialFilterBar
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 2xl:grid-cols-3">
              {filteredEditorials.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700">
                  Nothing matches that filter yet. Try a different category or
                  clear your search.
                </div>
              ) : (
                filteredEditorials.map((item) => (
                  <EditorialCard key={item.id} item={item} />
                ))
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Latest dispatches
                    </p>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Fresh drops every week
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                    Curated
                  </span>
                </div>

                <ul className="mt-4 space-y-3">
                  {sidebarItems.map((item) => (
                    <SidebarCard key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};
