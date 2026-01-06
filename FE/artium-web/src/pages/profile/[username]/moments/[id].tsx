import { useRouter } from "next/router";
import { ProfileMomentDetailPageView } from "@domains/profile/views/ProfileMomentDetailPage";
import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";

const ProfileMomentDetailPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { username, id } = router.query;

  return <ProfileMomentDetailPageView username={username} momentId={id} />;
};

ProfileMomentDetailPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default ProfileMomentDetailPage;
