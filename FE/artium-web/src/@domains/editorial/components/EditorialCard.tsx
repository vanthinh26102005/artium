import { ArrowRight, Clock } from "lucide-react";
import { EditorialItem } from "@domains/editorial/data/editorials";

type EditorialCardProps = {
  item: EditorialItem;
};

const formatPublishedDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));

export const EditorialCard = ({ item }: EditorialCardProps) => {
  const formattedDate = formatPublishedDate(item.publishedAt);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(15,23,42,0.10)]">
      <div className="relative h-52 w-full overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
        <div className="absolute left-4 top-4 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 backdrop-blur">
          {item.category}
        </div>
      </div>

      <div className="space-y-3 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-900">{item.author}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>{formattedDate}</span>
          <span className="flex items-center gap-1 text-slate-600">
            <Clock className="h-3.5 w-3.5" />
            {item.readTime}
          </span>
        </div>

        <h3 className="text-lg font-semibold leading-tight text-slate-900 group-hover:text-blue-700">
          {item.title}
        </h3>

        <p className="text-sm leading-relaxed text-slate-600">{item.excerpt}</p>

        <div className="flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-700"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:translate-x-0.5"
        >
          Read story
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
};
