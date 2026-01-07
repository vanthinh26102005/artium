// @domains - discover
import { type DiscoverInspireItem } from "@domains/discover/mock/mockInspire";

type InspireCardProps = {
  item: DiscoverInspireItem;
};

export const InspireCard = ({ item }: InspireCardProps) => {
  // -- state --

  // -- derived --
  const isImageLayout = item.layoutVariant === "image";

  // -- handlers --

  // -- render --
  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.08)] ${
        isImageLayout ? "overflow-hidden" : "p-6"
      }`}
    >
      {isImageLayout ? (
        <>
          {/* image layout */}
          <div>
            {/* media */}
            <div className="aspect-[4/3] w-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100" />

            {/* content */}
            <div className="space-y-2 px-4 pb-5 pt-4">
              {/* meta */}
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {item.categoryLabel}
              </div>
              {/* title */}
              <h3 className="text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              {/* subtitle */}
              <p className="text-sm text-slate-600">{item.subtitle}</p>
              {/* date */}
              <div className="text-xs text-slate-400">{item.date}</div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* text layout */}
          <div className="flex h-full flex-col justify-between space-y-4">
            {/* content */}
            <div className="space-y-3">
              {/* meta */}
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {item.categoryLabel}
              </div>
              {/* title */}
              <h3 className="text-lg font-semibold text-slate-900">
                {item.title}
              </h3>
              {/* subtitle */}
              <p className="text-sm text-slate-600">{item.subtitle}</p>
            </div>

            {/* date */}
            <div className="text-xs text-slate-400">{item.date}</div>
          </div>
        </>
      )}
    </article>
  );
};
