import { ArrowRight, Bookmark, Clock, Sparkles } from "lucide-react";
import { EditorialItem } from "@domains/editorial/data/editorials";

type EditorialHeroProps = {
  item: EditorialItem;
};

const formatPublishedDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));

export const EditorialHero = ({ item }: EditorialHeroProps) => {
  const formattedDate = formatPublishedDate(item.publishedAt);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-[0_16px_48px_rgba(15,23,42,0.2)]">
      <div className="absolute inset-0">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-slate-900/40" />
      </div>

      <div className="relative grid gap-10 p-8 sm:p-10 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:p-14">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white/80 backdrop-blur">
            <span className="rounded-full bg-green-400/80 px-2 py-1 text-[10px] font-black uppercase text-slate-900">
              New
            </span>
            {item.category}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-white/80">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold backdrop-blur">
              <Clock className="h-4 w-4" />
              {item.readTime}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span className="font-semibold">{formattedDate}</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span className="text-white/80">{item.author}</span>
          </div>

          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/70">
              From the Artium editorial desk
            </p>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]">
              {item.title}
            </h1>
            <p className="max-w-3xl text-lg leading-relaxed text-white/80 sm:text-xl">
              {item.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-[0_12px_30px_rgba(15,23,42,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(15,23,42,0.30)]"
            >
              Read the feature
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/15"
            >
              <Bookmark className="h-4 w-4" />
              Save for later
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-lg">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
            <Sparkles className="h-4 w-4" />
            Highlights
          </div>

          <ul className="mt-5 space-y-3 text-sm text-white/80">
            {item.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="flex items-start gap-3 rounded-xl bg-white/5 px-4 py-3 text-white/80"
              >
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-300" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">{tag}</p>
                  <p className="text-white/70">
                    {`Why it matters: ${tag.toLowerCase()} shows up in this story.`}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/70">
            This editorial pulls from conversations with curators, art advisors, and
            collectors on Artium. Expect a lean read with links you can act on.
          </div>
        </div>
      </div>
    </section>
  );
};
