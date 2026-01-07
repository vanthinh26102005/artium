// react
import { useState } from "react";

// @domains - discover
import { ProfileCard } from "@domains/discover/components/cards/ProfileCard";
import {
  mockProfiles,
  type DiscoverProfile,
} from "@domains/discover/mock/mockProfiles";

const buildInitialFollowState = (profiles: DiscoverProfile[]) =>
  profiles.reduce<Record<string, boolean>>((acc, profile) => {
    acc[profile.id] = Boolean(profile.isFollowing);
    return acc;
  }, {});

export const ProfilesGrid = () => {
  // -- state --
  const [followingById, setFollowingById] = useState(() =>
    buildInitialFollowState(mockProfiles),
  );

  // -- derived --

  // -- handlers --
  const handleToggleFollow = (profileId: string) => {
    setFollowingById((prev) => ({
      ...prev,
      [profileId]: !prev[profileId],
    }));
  };

  // -- render --
  return (
    <section className="mt-10">
      {/* grid */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-[28px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {mockProfiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isFollowing={Boolean(followingById[profile.id])}
            onToggleFollow={() => handleToggleFollow(profile.id)}
          />
        ))}
      </div>
    </section>
  );
};
