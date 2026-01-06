import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  Share2,
  XCircle,
} from "lucide-react";
import {
  type DiscoverEvent,
  type EventStatus,
} from "@domains/discover/mock/mockEvents";
import ChatIcon from "shared/icons/ChatIcon";
import LinkedInAltIcon from "shared/icons/LinkedInAltIcon";
import { SendMessageIcon } from "shared/icons/SendMessageIcon";
import { SocialIcon } from "shared/icons/SocialIcon";
import TwitterSolidIcon from "shared/icons/TwitterSolidIcon";

interface EventCardProps {
  event: DiscoverEvent;
  status: EventStatus;
  onStatusChange: (nextStatus: EventStatus) => void;
}

const statusStyles: Record<EventStatus, string> = {
  going: "border-blue-200 bg-blue-100 text-blue-700",
  maybe: "border-amber-200 bg-amber-100 text-amber-700",
  notGoing: "border-rose-200 bg-rose-100 text-rose-700",
  rsvp: "border-slate-200 bg-white text-slate-700",
};

const statusLabels: Record<EventStatus, string> = {
  going: "Going",
  maybe: "Maybe",
  notGoing: "Not Going",
  rsvp: "RSVP",
};

const StatusIcon = ({ status }: { status: EventStatus }) => {
  if (status === "going") {
    return <CheckCircle2 className="h-4 w-4" />;
  }

  if (status === "maybe") {
    return <HelpCircle className="h-4 w-4" />;
  }

  if (status === "notGoing") {
    return <XCircle className="h-4 w-4" />;
  }

  return null;
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  status,
  onStatusChange,
}) => {
  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const rsvpRef = useRef<HTMLDivElement | null>(null);
  const shareRef = useRef<HTMLDivElement | null>(null);
  const shareLink = `https://www.Artium.com/event/${event.id}`;
  const shareOptions = [
    { label: "WhatsApp", icon: <ChatIcon className="h-5 w-5" /> },
    { label: "Facebook", icon: <SocialIcon className="h-5 w-5" /> },
    { label: "X", icon: <TwitterSolidIcon className="h-4 w-4" /> },
    {
      label: "LinkedIn",
      icon: <LinkedInAltIcon width={18} height={18} />,
    },
    { label: "Telegram", icon: <SendMessageIcon className="h-6 w-6" /> },
  ];

  useEffect(() => {
    if (!isRsvpOpen && !isShareOpen) {
      return;
    }

    const handleClick = (eventTarget: MouseEvent) => {
      const target = eventTarget.target as Node;
      if (rsvpRef.current && rsvpRef.current.contains(target)) {
        return;
      }
      if (shareRef.current && shareRef.current.contains(target)) {
        return;
      }
      setIsRsvpOpen(false);
      setIsShareOpen(false);
    };

    const handleKeyDown = (eventKey: KeyboardEvent) => {
      if (eventKey.key === "Escape") {
        setIsRsvpOpen(false);
        setIsShareOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isRsvpOpen, isShareOpen]);

  const handleSelectStatus = (nextStatus: EventStatus) => {
    onStatusChange(nextStatus);
    setIsRsvpOpen(false);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 1500);
    } catch {
      setHasCopied(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.08)]">
      <div className="relative overflow-hidden rounded-t-2xl">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="aspect-[16/9] w-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100" />
        )}
        <div className="absolute right-4 top-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            {event.month}
          </span>
          <span className="text-lg font-semibold text-slate-900">
            {event.day}
          </span>
        </div>
      </div>
      <div className="space-y-3 px-4 pb-4 pt-3">
        <div className="text-xs text-slate-500">
          {event.location} | {event.startTime}
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {event.title}
        </h3>
        {typeof event.attendees === "number" ? (
          <div className="text-xs text-slate-500">
            {event.attendees} attendee{event.attendees === 1 ? "" : "s"}
          </div>
        ) : null}
        <div className="relative z-10 flex items-center gap-2 pt-2">
          <div className="relative flex-1" ref={rsvpRef}>
            <button
              type="button"
              onClick={() => {
                setIsShareOpen(false);
                setIsRsvpOpen((prev) => !prev);
              }}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusStyles[status]
                }`}
            >
              <StatusIcon status={status} />
              {statusLabels[status]}
              <ChevronDown className="h-4 w-4" />
            </button>
            {isRsvpOpen ? (
              <div className="absolute left-0 top-full z-30 mt-2 w-full min-w-[180px] rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {([
                  { value: "going", label: "Going" },
                  { value: "maybe", label: "Maybe" },
                  { value: "notGoing", label: "Not Going" },
                ] as Array<{ value: EventStatus; label: string }>).map(
                  (option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectStatus(option.value)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <StatusIcon status={option.value} />
                      {option.label}
                    </button>
                  ),
                )}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            <Mail className="h-4 w-4" />
            Invite
          </button>
          <div className="relative" ref={shareRef}>
            <button
              type="button"
              aria-label="Share"
              onClick={() => {
                setIsRsvpOpen(false);
                setIsShareOpen((prev) => !prev);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700"
            >
              <Share2 className="h-4 w-4" />
            </button>
            {isShareOpen ? (
              <div className="absolute right-0 top-full z-30 mt-3 w-[280px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:w-[360px]">
                <div className="flex items-center justify-between">
                  {shareOptions.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      aria-label={option.label}
                      className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700"
                    >
                      {option.icon}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="w-full bg-transparent text-sm text-slate-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="text-sm font-semibold text-blue-600"
                  >
                    {hasCopied ? "Copied" : "Copy Link"}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};
