// @shared - components
import { Button } from "@shared/components/ui/button";
import { Textarea } from "@shared/components/ui/textarea";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - inventory upload
import { UPLOAD_TAG_OPTIONS } from "@domains/inventory-upload/constants/uploadTagOptions";
import { UPLOAD_TRIVIA_QUESTIONS } from "@domains/inventory-upload/constants/uploadTriviaQuestions";
import { VideoPicker } from "@domains/inventory-upload/components/step-1/VideoPicker";
import {
  UPLOAD_MEDIA_RULES,
  useInventoryUploadStore,
} from "@domains/inventory-upload/stores/useInventoryUploadStore";

const SECTION_TITLE_CLASSNAME =
  "text-[13px] font-extrabold uppercase tracking-[0.05em] text-black/50 lg:text-[17px]";
const LABEL_CLASSNAME =
  "text-[11px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[12px]";
const TEXTAREA_BASE_CLASSNAME =
  "min-h-[140px] text-[15px] lg:min-h-[160px] lg:text-[16px]";

type Step2LayoutProps = {
  className?: string;
};

type Step2ColumnProps = {
  className?: string;
};

type TagGroupProps = {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
};

const TagGroup = ({ label, options, selected, onToggle }: TagGroupProps) => {
  return (
    <div>
      <p className={LABEL_CLASSNAME}>
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <Button
              key={option}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onToggle(option)}
              className={cn(
                "h-[26px] rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] transition lg:h-[28px] lg:text-[12px]",
                isSelected
                  ? "border-[#0F6BFF] bg-[#0F6BFF] text-white"
                  : "border-black/20 text-black/60 hover:border-[#0F6BFF] hover:text-[#0F6BFF]",
              )}
            >
              {option}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

const Step2LeftColumn = ({ className }: Step2ColumnProps) => {
  // -- state --
  const tags = useInventoryUploadStore((state) => state.detailsDraft.tags);
  const addTag = useInventoryUploadStore((state) => state.addTag);
  const removeTag = useInventoryUploadStore((state) => state.removeTag);

  const handleToggle = (group: "vibes" | "values" | "mediums", value: string) => {
    if (tags[group].includes(value)) {
      removeTag(group, value);
      return;
    }
    addTag(group, value);
  };

  return (
    <div className={cn("space-y-4 lg:space-y-8", className)}>
      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={SECTION_TITLE_CLASSNAME}>
          Artwork tags
        </p>
        <div className="mt-4 space-y-6">
          <TagGroup
            label="Vibes"
            options={UPLOAD_TAG_OPTIONS.vibes}
            selected={tags.vibes}
            onToggle={(value) => handleToggle("vibes", value)}
          />
          <TagGroup
            label="Values"
            options={UPLOAD_TAG_OPTIONS.values}
            selected={tags.values}
            onToggle={(value) => handleToggle("values", value)}
          />
          <TagGroup
            label="Mediums"
            options={UPLOAD_TAG_OPTIONS.mediums}
            selected={tags.mediums}
            onToggle={(value) => handleToggle("mediums", value)}
          />
        </div>
      </div>
    </div>
  );
};

const Step2RightColumn = ({ className }: Step2ColumnProps) => {
  // -- state --
  const video = useInventoryUploadStore((state) => state.video);
  const errors = useInventoryUploadStore((state) => state.errors);
  const setVideo = useInventoryUploadStore((state) => state.setVideo);
  const trivias = useInventoryUploadStore((state) => state.detailsDraft.trivias);
  const addTrivia = useInventoryUploadStore((state) => state.addTrivia);
  const updateTrivia = useInventoryUploadStore((state) => state.updateTrivia);
  const removeTrivia = useInventoryUploadStore((state) => state.removeTrivia);

  return (
    <div className={cn("space-y-4 lg:space-y-8", className)}>
      <VideoPicker
        video={video}
        error={errors.video}
        accept={UPLOAD_MEDIA_RULES.VIDEO_ACCEPT}
        maxSizeLabel={`Max ${UPLOAD_MEDIA_RULES.MAX_VIDEO_SIZE_MB}MB`}
        title="Artwork moments"
        description="Upload moments of your artwork."
        helperText="Supported formats: MOV, MP4, WEBM. Maximum duration: 60 seconds."
        variant="card"
        dropzoneClassName="min-h-[240px] lg:min-h-[280px]"
        onSelect={setVideo}
        onRemove={() => setVideo(null)}
      />

      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={SECTION_TITLE_CLASSNAME}>
          Quick facts
        </p>
        <div className="mt-4 space-y-4">
          {trivias.map((trivia, index) => {
            const answerError = errors[`trivia-${trivia.id}-answer`];
            return (
              <div
                key={trivia.id}
                className="rounded-2xl border border-black/10 bg-[#FDFDFD] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className={LABEL_CLASSNAME}>
                    Question {index + 1}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTrivia(trivia.id)}
                  >
                    Remove
                  </Button>
                </div>
                <select
                  className="mt-3 h-[52px] w-full rounded-[8px] border border-input bg-white px-[16px] text-[15px] text-foreground lg:h-[56px] lg:text-[16px]"
                  value={trivia.question}
                  onChange={(event) =>
                    updateTrivia(trivia.id, "question", event.target.value)
                  }
                >
                  <option value="">Select a question</option>
                  {UPLOAD_TRIVIA_QUESTIONS.map((question) => (
                    <option key={question} value={question}>
                      {question}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm text-[#898788]">
                  Select a question from the dropdown to share more insights.
                </p>
                <div className="mt-3">
                  <Textarea
                    value={trivia.answer}
                    onChange={(event) =>
                      updateTrivia(trivia.id, "answer", event.target.value)
                    }
                    placeholder="Share more context..."
                    className={TEXTAREA_BASE_CLASSNAME}
                  />
                  {answerError ? (
                    <p className="mt-2 text-sm text-red-600">{answerError}</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={addTrivia}>
            Add another
          </Button>
          <span className="text-sm text-[#898788]">
            {trivias.length} {trivias.length === 1 ? "entry" : "entries"}
          </span>
        </div>
      </div>
    </div>
  );
};

export const Step2Layout = ({ className }: Step2LayoutProps) => {
  return (
    <section className={cn("grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8", className)}>
      <Step2LeftColumn />
      <Step2RightColumn />
    </section>
  );
};

export { Step2LeftColumn, Step2RightColumn };
