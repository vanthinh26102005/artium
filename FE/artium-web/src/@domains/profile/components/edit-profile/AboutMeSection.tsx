import { getChipClasses, getInputClasses } from "@domains/profile/components/edit-profile/editProfileStyles";
import type { FormErrors, FormValues } from "@domains/profile/types/editProfile";

const PROFILE_CATEGORY_OPTIONS = ["Artist", "Advisor", "Collector", "Gallery", "Art Lover"];
const ROLE_OPTIONS = [
  "Curator",
  "Designer",
  "Musician",
  "Collector",
  "Newbie",
  "Photographer",
  "Craftsman",
  "Jeweler",
  "Explorer",
  "Buyer",
];

interface AboutMeSectionProps {
  formValues: FormValues;
  errors: FormErrors;
  showErrors: boolean;
  onUpdateField: (field: keyof FormValues, value: FormValues[keyof FormValues]) => void;
}

export const AboutMeSection = ({
  formValues,
  errors,
  showErrors,
  onUpdateField,
}: AboutMeSectionProps) => {
  const toggleSelection = (current: string[], value: string) =>
    current.includes(value) ? current.filter((item) => item !== value) : [...current, value];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">About Me</h2>

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="headline"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Headline
          </label>
          <input
            id="headline"
            value={formValues.headline}
            onChange={(event) => onUpdateField("headline", event.target.value)}
            maxLength={100}
            placeholder="Exploring art and building communities"
            className={getInputClasses()}
          />
          <div className="mt-1 flex min-h-[16px] items-center justify-end text-xs text-slate-400">
            <span>{formValues.headline.length}/100 characters</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="biography"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Biography
          </label>
          <textarea
            id="biography"
            value={formValues.biography}
            onChange={(event) => onUpdateField("biography", event.target.value)}
            maxLength={1000}
            placeholder="Share a bit about yourself"
            rows={4}
            className={`${getInputClasses()} resize-none`}
          />
          <div className="mt-1 flex min-h-[16px] items-center justify-end text-xs text-slate-400">
            <span>{formValues.biography.length}/1000 characters</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="websiteUrl"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Website URL
          </label>
          <input
            id="websiteUrl"
            value={formValues.websiteUrl}
            onChange={(event) => onUpdateField("websiteUrl", event.target.value)}
            placeholder="https://"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="instagram"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Instagram
          </label>
          <input
            id="instagram"
            value={formValues.instagram}
            onChange={(event) => onUpdateField("instagram", event.target.value)}
            placeholder="instagram.com/"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label
            htmlFor="twitter"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
          >
            Twitter
          </label>
          <input
            id="twitter"
            value={formValues.twitter}
            onChange={(event) => onUpdateField("twitter", event.target.value)}
            placeholder="x.com/"
            className={getInputClasses()}
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Choose what best describes you <span className="text-rose-500">*</span>
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {PROFILE_CATEGORY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() =>
                  onUpdateField(
                    "profileCategories",
                    toggleSelection(formValues.profileCategories, option),
                  )
                }
                className={getChipClasses(formValues.profileCategories.includes(option))}
              >
                {option}
              </button>
            ))}
          </div>
          {showErrors && errors.profileCategories ? (
            <p className="mt-2 text-xs text-rose-500">{errors.profileCategories}</p>
          ) : null}
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            My roles
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((option) => {
              const selected = formValues.roles.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    onUpdateField("roles", toggleSelection(formValues.roles, option))
                  }
                  className={getChipClasses(selected)}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
