import { getChipClasses } from "@domains/profile/components/edit-profile/editProfileStyles";
import type { FormValues } from "@domains/profile/types/editProfile";

const ARTISTIC_VIBES_OPTIONS = [
  "Joyful",
  "Vibrant",
  "Dreamy",
  "Peaceful",
  "Expressive",
  "Romantic",
  "Moody",
  "Vintage",
  "Natural",
  "Bold",
  "Avant Garde",
  "Minimalist",
  "Classic",
];
const ARTISTIC_VALUES_OPTIONS = [
  "Pride",
  "Cultural Heritage",
  "Equity",
  "Futurism",
  "Environment",
  "Feminism",
  "Human Experiences",
  "Escapism",
  "Social Awareness",
];
const ARTISTIC_MEDIUM_OPTIONS = [
  "Painting",
  "Drawing",
  "Illustration",
  "Immersive",
  "Digital",
  "Prints",
  "Video",
  "Photography",
  "Sculpture",
  "Installation",
  "Public Art",
  "Collage",
  "Mixed Media",
  "Performance Art",
];

interface ArtisticDirectionSectionProps {
  formValues: FormValues;
  onUpdateField: (field: keyof FormValues, value: FormValues[keyof FormValues]) => void;
}

export const ArtisticDirectionSection = ({
  formValues,
  onUpdateField,
}: ArtisticDirectionSectionProps) => {
  const toggleSelection = (current: string[], value: string) =>
    current.includes(value) ? current.filter((item) => item !== value) : [...current, value];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
        Artistic Direction
      </h2>

      <div className="mt-6 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Vibes</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ARTISTIC_VIBES_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() =>
                  onUpdateField("artisticVibes", toggleSelection(formValues.artisticVibes, option))
                }
                className={getChipClasses(formValues.artisticVibes.includes(option))}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Values</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ARTISTIC_VALUES_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() =>
                  onUpdateField(
                    "artisticValues",
                    toggleSelection(formValues.artisticValues, option),
                  )
                }
                className={getChipClasses(formValues.artisticValues.includes(option))}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Medium
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ARTISTIC_MEDIUM_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() =>
                  onUpdateField(
                    "artisticMediums",
                    toggleSelection(formValues.artisticMediums, option),
                  )
                }
                className={getChipClasses(formValues.artisticMediums.includes(option))}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
