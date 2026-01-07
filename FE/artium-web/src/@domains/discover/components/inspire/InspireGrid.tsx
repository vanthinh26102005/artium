// @domains - discover
import { InspireCard } from "@domains/discover/components/cards/InspireCard";
import { mockInspire } from "@domains/discover/mock/mockInspire";

export const InspireGrid = () => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <section className="mt-6">
      {/* grid */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-[28px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {mockInspire.map((item) => (
          <InspireCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
};
