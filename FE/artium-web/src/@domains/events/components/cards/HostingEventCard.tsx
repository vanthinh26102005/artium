// next
import Image from "next/image";

// third-party
import {
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  Share2,
  XCircle,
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
import { StatusButton } from "@domains/events/components/buttons/StatusButton";
import {
  type HostingEvent,
  type HostingEventStatus,
} from "@domains/events/mock/mockHostingEvents";

type HostingEventCardProps = {
  event: HostingEvent;
  status: HostingEventStatus;
  onStatusChange: (nextStatus: HostingEventStatus) => void;
  className?: string;
};

const statusLabels: Record<HostingEventStatus, string> = {
  going: "Going",
  maybe: "Maybe",
  notGoing: "Not Going",
  rsvp: "RSVP",
};

const StatusIcon = ({ status }: { status: HostingEventStatus }) => {
  // -- render --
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

export const HostingEventCard = ({
  event,
  status,
  onStatusChange,
  className,
}: HostingEventCardProps) => {
  // -- render --
  return (
    <article
      className={cn(
        "rounded-2xl border border-slate-200 bg-white font-inter shadow-[0_6px_16px_rgba(15,23,42,0.08)]",
        className,
      )}
    >
      {/* cover */}
      <div className="relative overflow-hidden rounded-t-2xl">
        <div className="relative aspect-video w-full">
          {event.imageUrl ? (
            <Image
              src={event.imageUrl}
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
            {event.month}
          </span>
          <span className="text-lg font-semibold text-slate-900">
            {event.day}
          </span>
        </div>
      </div>

      {/* details */}
      <div className="space-y-3 px-4 pb-4 pt-3">
        {/* meta */}
        <div className="text-[12px] font-normal leading-[12px] text-slate-500">
          {event.location} | {event.startTime}
        </div>

        {/* title */}
        <h3 className="text-[18px] font-semibold leading-[18px] text-slate-900">
          {event.title}
        </h3>

        {/* attendees */}
        <div className="text-[12px] font-normal leading-[12px] text-slate-500">
          {event.category} | {event.attendees} attendee
          {event.attendees === 1 ? "" : "s"}
        </div>

        {/* actions */}
        <div className="flex items-center gap-2 pt-2">
          {/* rsvp */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <StatusButton status={status} className="flex-1">
                <StatusIcon status={status} />
                {statusLabels[status]}
                <ChevronDown className="h-4 w-4" />
              </StatusButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-[10rem] rounded-xl border-slate-200 bg-white p-2 font-inter text-slate-900 shadow-lg">
              {([
                { value: "going", label: "Going" },
                { value: "maybe", label: "Maybe" },
                { value: "notGoing", label: "Not Going" },
              ] as Array<{ value: HostingEventStatus; label: string }>).map(
                (option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onSelect={() => onStatusChange(option.value)}
                    className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                  >
                    <StatusIcon status={option.value} />
                    {option.label}
                  </DropdownMenuItem>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* invite */}
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-slate-200 bg-white text-sm font-semibold text-slate-700"
          >
            <Mail className="h-4 w-4" />
            Invite
          </Button>

          {/* share */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Share"
            className="rounded-full border-slate-200 bg-white text-slate-700"
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
};

