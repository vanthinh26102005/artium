import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { MOCK_USERS } from "@shared/mocks/data/mockUsers";
import { MOCK_ARTWORKS } from "@shared/mocks/data/mockArtworks";
import { ArtworkCard } from "@/@shared/components/ui/ArtworkCard";
import { Section } from "@/@shared/components/ui/Section";
import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";

const ProfilePage: NextPageWithLayout = () => {
  const router = useRouter();
  const { username } = router.query;

  // Find user or fallback to first one for demo
  const user =
    MOCK_USERS.find((u) => u.username === username) || MOCK_USERS[0];

  // Filter artworks just to show some variety (mock logic)
  const userArtworks = MOCK_ARTWORKS.filter((_, i) => i % 2 === 0);

  if (!user) return <div>Loading...</div>;

  return (
    <>
      <Metadata title={`${user.displayName} (@${user.username}) | Artium`} />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="rounded-full p-1 bg-white">
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-24 h-24 rounded-full bg-gray-200 object-cover"
              />
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Follow
            </button>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{user.displayName}</h1>
            <p className="text-gray-500 font-medium">@{user.username}</p>
            <p className="mt-4 text-gray-700 max-w-2xl">{user.bio}</p>
          </div>
        </div>
      </div>

      <Section title="Created Artworks">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {userArtworks.map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      </Section>
    </>
  );
};

ProfilePage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default ProfilePage;
