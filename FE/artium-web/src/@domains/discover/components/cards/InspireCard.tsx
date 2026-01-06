import React from "react";
import { type DiscoverInspireItem } from "@domains/discover/mock/mockInspire";

interface InspireCardProps {
  item: DiscoverInspireItem;
}

export const InspireCard: React.FC<InspireCardProps> = ({ item }) => {
  const isImageLayout = item.layoutVariant === "image";

  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.08)] ${
        isImageLayout ? "overflow-hidden" : "p-6"
      }`}
    >
      {isImageLayout ? (
        <div>
          <div className="aspect-[4/3] w-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100" />
          <div className="space-y-2 px-4 pb-5 pt-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              {item.categoryLabel}
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {item.title}
            </h3>
            <p className="text-sm text-slate-600">{item.subtitle}</p>
            <div className="text-xs text-slate-400">{item.date}</div>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              {item.categoryLabel}
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              {item.title}
            </h3>
            <p className="text-sm text-slate-600">{item.subtitle}</p>
          </div>
          <div className="text-xs text-slate-400">{item.date}</div>
        </div>
      )}
    </article>
  );
};
