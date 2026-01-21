// react
import { useMemo } from "react";

// next
import Image from "next/image";

// third-party
import {
  Copy,
  Lock,
  Mail,
  MoreHorizontal,
  PencilLine,
  Share2,
  Trash2,
  Unlock,
} from "lucide-react";

// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - events
import { type HostingEvent } from "@domains/events/state/useHostingEventsStore";
import { EVENT_TYPE_OPTIONS } from "@domains/events/constants/eventFormOptions";

type HostingEventCardProps = {
  event: HostingEvent;
  className?: string;
  onInvite?: (event: HostingEvent) => void;
  onShare?: (event: HostingEvent) => void;
  onEdit?: (event: HostingEvent) => void;
  onCopyLink?: (event: HostingEvent) => void;
  onDelete?: (event: HostingEvent) => void;
  onClick?: (eventId: string) => void;
};

const formatBadge = (date: Date, timeZone?: string) => {
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone,
  }).format(date);
  const day = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    timeZone,
  }).format(date);
  return { month, day };
};

const formatMeta = (event: HostingEvent) => {
  const date = new Date(event.startDateTime);
  const timeZone = event.timeZone || undefined;
  const weekdayTime = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
  return `${event.location} · ${weekdayTime}`;
};

export const HostingEventCard = ({
  event,
  className,
  onInvite,
  onShare,
  onEdit,
  onCopyLink,
  onDelete,
  onClick,
}: HostingEventCardProps) => {
  const typeMap = useMemo(() => {
    const map = new Map<string, string>();
    EVENT_TYPE_OPTIONS.forEach((opt) => map.set(opt.value, opt.label));
    return map;
  }, []);
  const badge = formatBadge(new Date(event.startDateTime), event.timeZone);
  const meta = formatMeta(event);
  const typeText = event.types.length
    ? event.types.map((t) => typeMap.get(t) ?? t).join(", ")
    : "Other";
  const isPrivate = event.visibility === "private";

  const handleCardClick = () => {
    if (onClick) {
      onClick(event.id);
    }
  };

  const stopAnd = (e: any, cb?: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    cb?.();
  };

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border border-slate-200 bg-white font-inter shadow-[0_6px_16px_rgba(15,23,42,0.08)] transition hover:shadow-[0_10px_22px_rgba(15,23,42,0.12)]",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={handleCardClick}
    >
      {/* cover */}
      <div className="relative overflow-hidden rounded-t-2xl">
        <div className="relative aspect-video w-full">
          {event.coverImageUrl ? (
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="h-full w-full bg-linear-to-br from-slate-100 via-slate-200 to-slate-100" />
          )}
        </div>

        {/* date badge */}
        <div className="absolute right-4 top-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            {badge.month}
          </span>
          <span className="text-lg font-semibold text-slate-900">
            {badge.day}
          </span>
        </div>
      </div>

      {/* details */}
      <div className="flex flex-1 flex-col space-y-3 px-4 pb-4 pt-3">
        {/* meta */}
        <div className="break-words text-[12px] font-normal leading-[18px] text-slate-500">
          {meta}
        </div>

        {/* title */}
        <h3 className="break-words text-[18px] font-semibold leading-[22px] text-slate-900">
          {event.title}
        </h3>

        <p className="break-words text-[12px] leading-[18px] text-muted-foreground">
          <span>{typeText}</span>
          <span className="relative top-[-2px] mx-1">•</span>
          <span className="whitespace-nowrap">
            {event.attendees} attendee{event.attendees === 1 ? "" : "s"}
          </span>
          {isPrivate ? (
            <Lock className="ml-1 inline-block h-[16px] w-[16px] align-text-bottom" strokeWidth="1.5" />
          ) : (
            <Unlock className="ml-1 inline-block h-[16px] w-[16px] align-text-bottom" strokeWidth="1.5" />
          )}
        </p>

        {/* actions */}
        <div className="mt-auto grid grid-cols-[1fr_1fr_auto] items-center gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer justify-center gap-2 rounded-full border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            onClick={(e) => {
              e.stopPropagation();
              onInvite?.(event);
            }}
          >
            <Mail className="h-4 w-4" />
            Invite
          </Button>

          <Button
            type="button"
            variant="outline"
            className="cursor-pointer justify-center gap-2 rounded-full border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            onClick={(e) => {
              e.stopPropagation();
              onShare?.(event);
            }}
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="More actions"
                className="h-10 w-10 cursor-pointer rounded-full border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-[10rem] rounded-xl border-slate-200 bg-white p-2 font-inter text-slate-900 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenuItem
                onSelect={(e) => stopAnd(e, () => onEdit?.(event))}
                className="flex cursor-pointer items-center gap-2 rounded-lg text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:bg-slate-100"
              >
                <PencilLine className="h-4 w-4" />
                Edit event
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={(e) => stopAnd(e, () => onCopyLink?.(event))}
                className="flex cursor-pointer items-center gap-2 rounded-lg text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:bg-slate-100"
              >
                <Copy className="h-4 w-4" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={(e) => stopAnd(e, () => onDelete?.(event))}
                className="flex cursor-pointer items-center gap-2 rounded-lg text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50 focus:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                Delete event
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </article>
  );
};
