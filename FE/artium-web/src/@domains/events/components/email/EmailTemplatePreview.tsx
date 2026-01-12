import { Calendar, MapPin, Clock } from "lucide-react";
import type { HostingEvent } from "@domains/events/state/useHostingEventsStore";

type EmailTemplatePreviewProps = {
  event: HostingEvent;
  recipientIds: string[];
};

// Format event date for email display
const formatEventDate = (dateString: string, timeZone?: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: timeZone || undefined,
  }).format(date);
};

// Format event time for email display
const formatEventTime = (startDateTime: string, endDateTime: string, timeZone?: string) => {
  const start = new Date(startDateTime);
  const end = new Date(endDateTime);

  const startTime = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timeZone || undefined,
  }).format(start);

  const endTime = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timeZone || undefined,
  }).format(end);

  return `${startTime} - ${endTime}`;
};

export function EmailTemplatePreview({ event }: EmailTemplatePreviewProps) {
  // Mock current user (future: get from auth context)
  const host = {
    fullName: "Hữu Phan",
    username: "huuphan",
    avatarUrl: "https://i.pravatar.cc/96?img=1",
  };

  return (
    <div className="font-inter mx-auto max-w-[600px] bg-slate-50 text-slate-900">
      {/* Email Header with Artium Branding */}
      <div className="bg-slate-900 px-6 py-8 text-center">
        <div className="text-3xl font-bold tracking-tight text-white">
          ARTIUM
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white p-8">
        <h2 className="mb-6 text-center text-2xl font-bold text-slate-900">
          You're invited to {event.title}
        </h2>

        <p className="mb-6 text-center text-sm text-slate-600">
          Hi [Invitee Name],
        </p>

        <p className="mb-8 text-center text-base text-slate-700">
          You're invited to <span className="font-semibold">{event.title}</span>, hosted by{" "}
          <span className="font-semibold text-blue-600">{host.fullName}</span> on Artium.
        </p>

        {/* Event Cover Image */}
        {event.coverImageUrl && (
          <div className="mb-8 overflow-hidden rounded-lg">
            <img
              src={event.coverImageUrl}
              alt={event.title}
              className="h-auto w-full object-cover"
            />
          </div>
        )}

        {/* Event Details Section */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Event Details</h3>

          <div className="space-y-4">
            {/* Date */}
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
              <div>
                <div className="font-medium text-slate-900">
                  {formatEventDate(event.startDateTime, event.timeZone)}
                </div>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
              <div>
                <div className="font-medium text-slate-900">
                  {formatEventTime(event.startDateTime, event.endDateTime, event.timeZone)}
                </div>
                {event.timeZone && (
                  <div className="text-xs text-slate-600">
                    {event.timeZone.replace(/_/g, " ")}
                  </div>
                )}
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
              <div>
                <div className="font-medium text-slate-900">
                  {event.locationType === "online" ? "Online Event" : event.location}
                </div>
                {event.locationType === "in-person" && event.address && (
                  <div className="text-sm text-slate-600">{event.address}</div>
                )}
                {event.locationType === "in-person" && event.venueDetails && (
                  <div className="text-sm text-slate-600">{event.venueDetails}</div>
                )}
                {event.locationType === "online" && event.onlineUrl && (
                  <a
                    href={event.onlineUrl}
                    className="text-sm text-blue-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {event.onlineUrl}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <div className="mb-8">
            <h3 className="mb-3 text-lg font-semibold text-slate-900">About this event</h3>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {event.description}
            </p>
          </div>
        )}

        {/* CTA Button */}
        <div className="mb-8 text-center">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow-md hover:bg-blue-700"
          >
            RSVP Now
          </button>
        </div>

        {/* Host Signature */}
        <div className="border-t border-slate-200 pt-6">
          <div className="flex items-center gap-4">
            <img
              src={host.avatarUrl}
              alt={host.fullName}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Hosted by {host.fullName}
              </div>
              <div className="text-xs text-slate-600">@{host.username} on Artium</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-100 px-6 py-6 text-center">
        <p className="mb-2 text-xs text-slate-600">
          Selected contacts and groups will be automatically deduplicated. Each invitee will only receive one email.
        </p>
        <p className="text-xs text-slate-500">Powered by Artium</p>
      </div>
    </div>
  );
}
