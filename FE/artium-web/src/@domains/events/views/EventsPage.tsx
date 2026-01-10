// @shared - metadata
import { Metadata } from "@/components/SEO/Metadata";

// @domains - events
import { EventsHostingSection } from "@domains/events/components/sections/EventsHostingSection";

export const EventsPage = () => {
  // -- render --
  return (
    <>
      <Metadata title="Events | Artium" />
      <div className="py-8">
        <EventsHostingSection />
      </div>
    </>
  );
};
