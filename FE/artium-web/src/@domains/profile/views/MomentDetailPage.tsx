// react
import { useState } from "react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { SiteHeader } from "@shared/components/layout/SiteHeader";

// @domains - profile
import { MomentDetailView } from "@domains/profile/components/MomentDetailView";
import { useGetMomentDetails } from "@domains/profile/hooks/useGetMomentDetails";

type MomentDetailPageProps = {
  username: string;
  momentId: string;
};

export const MomentDetailPage = ({ username, momentId }: MomentDetailPageProps) => {
  // Fetch moment details using custom hook
  const { data: momentData, isLoading } = useGetMomentDetails(momentId);
  const [moment, setMoment] = useState(momentData);
  const [comments] = useState([]);

  // Update local state when data changes
  if (momentData && momentData.id !== moment.id) {
    setMoment(momentData);
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 mx-auto mb-4" />
          <p className="text-sm text-slate-500">Loading moment...</p>
        </div>
      </div>
    );
  }

  const handleLike = () => {
    setMoment((prev) => ({
      ...prev,
      isLiked: !prev.isLiked,
      stats: {
        ...prev.stats,
        likes: prev.isLiked ? prev.stats.likes - 1 : prev.stats.likes + 1,
      },
    }));
  };

  const handleSave = () => {
    setMoment((prev) => ({
      ...prev,
      isSaved: !prev.isSaved,
    }));
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: moment.title,
        text: moment.caption,
        url: window.location.href,
      });
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const pageTitle = `${moment.author.displayName} on Artium: "${moment.title}"`;

  return (
    <div className="min-h-screen bg-slate-50">
      <Metadata title={pageTitle} />
      <SiteHeader />
      <MomentDetailView
        moment={moment}
        comments={comments}
        onLike={handleLike}
        onSave={handleSave}
        onShare={handleShare}
      />
    </div>
  );
};
