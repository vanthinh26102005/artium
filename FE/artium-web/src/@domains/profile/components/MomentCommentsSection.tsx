// react
import { useState, type FormEvent } from "react";

// next
import Image from "next/image";

// @domains - profile
import { MomentComment } from "@domains/profile/types";

// local
import { CollapsibleSection } from "./CollapsibleSection";

type MomentCommentsSectionProps = {
  comments?: MomentComment[];
  currentUser?: MomentComment["author"];
  onAddComment?: (content: string) => void;
  momentId: string;
};

export const MomentCommentsSection = ({
  comments = [],
  currentUser,
  onAddComment,
  momentId,
}: MomentCommentsSectionProps) => {
  const [draft, setDraft] = useState("");
  const trimmedDraft = draft.trim();
  const canSubmit = trimmedDraft.length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || !onAddComment) {
      return;
    }
    onAddComment(trimmedDraft);
    setDraft("");
  };

  return (
    <CollapsibleSection title="Comments" defaultOpen={true}>
      {comments.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-500">
            No comments yet. Be the first to comment!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-slate-200">
                <Image
                  src={comment.author.avatarUrl}
                  alt={comment.author.displayName}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {comment.author.displayName}
                  </p>
                  <span className="text-xs text-slate-500">
                    @{comment.author.username}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {comment.content}
                </p>
                <p className="text-xs text-slate-400">
                  {new Date(comment.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-slate-200">
        <form className="flex gap-3" onSubmit={handleSubmit}>
          <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-slate-200">
            {currentUser?.avatarUrl ? (
              <Image
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : null}
          </div>
          <input
            type="text"
            name={`comment-${momentId}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a comment..."
            className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Post
          </button>
        </form>
      </div>
    </CollapsibleSection>
  );
};
