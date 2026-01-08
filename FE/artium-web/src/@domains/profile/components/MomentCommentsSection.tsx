// next
import Image from "next/image";

// @domains - profile
import { MomentComment } from "@domains/profile/types";

// local
import { CollapsibleSection } from "./CollapsibleSection";

type MomentCommentsSectionProps = {
  comments?: MomentComment[];
  momentId: string;
};

export const MomentCommentsSection = ({
  comments = [],
  momentId,
}: MomentCommentsSectionProps) => {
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

      {/* Comment Input - Future implementation */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <div className="flex gap-3">
          <div className="h-10 w-10 flex-shrink-0 rounded-full bg-slate-200" />
          <input
            type="text"
            placeholder="Add a comment..."
            className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            disabled
          />
        </div>
      </div>
    </CollapsibleSection>
  );
};
