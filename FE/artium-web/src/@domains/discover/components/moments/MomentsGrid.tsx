// @domains - discover
import { MomentCard } from "@domains/discover/components/cards/MomentCard";
import { mockMoments } from "@domains/discover/mock/mockMoments";

export const MomentsGrid = () => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <section className="mt-6">
      {/* grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {mockMoments.map((moment) => (
          <MomentCard key={moment.id} moment={moment} />
        ))}
      </div>
    </section>
  );
};
