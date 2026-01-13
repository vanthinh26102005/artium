import type { ComponentType } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  BadgeCheck,
  Calendar,
  Contact,
  DollarSign,
  Gift,
  Globe,
  Home,
  Image as ImageIcon,
  LayoutPanelLeft,
  LogOut,
  Mail,
  MessageCircle,
  MoreVertical,
  Share2,
  Store,
  User,
  Users,
} from "lucide-react";
import { PageItemGroup } from "@shared/components/display/PageItemGroup";
import { useAuthStore } from "@shared/stores/useAuthStore";

type BadgeType = "Pro" | "Premier";

interface SidebarItemConfig {
  label: string;
  href?: string;
  icon: ComponentType<{ className?: string }>;
  badge?: BadgeType;
}

const badgeStyles: Record<BadgeType, string> = {
  Pro: "bg-blue-600 text-white",
  Premier: "bg-amber-400 text-white",
};

const topItems: SidebarItemConfig[] = [
  { label: "Home", href: "/homepage", icon: Home },
  { label: "Profile", href: "/profile/artiumfan", icon: User },
  { label: "Messages", href: "/messages", icon: MessageCircle },
];

const mainItems: SidebarItemConfig[] = [
  { label: "Portfolio", href: "/portfolio", icon: Store },
  { label: "Custom Website", href: "/custom-website", icon: Globe, badge: "Pro" },
  { label: "Events", href: "/events", icon: Calendar, badge: "Pro" },
  { label: "Inventory", href: "/inventory", icon: ImageIcon },
  {
    label: "Artist Management",
    href: "/artist-management",
    icon: Users,
    badge: "Premier",
  },
  { label: "Contact Management", href: "/contact-management", icon: Contact },
  { label: "Marketing Email", href: "/marketing-email", icon: Mail, badge: "Pro" },
  { label: "Private Views", href: "/private-views", icon: LayoutPanelLeft },
  { label: "Promotions", href: "/promotions", icon: Gift, badge: "Pro" },
  { label: "Refer & earn", href: "/refer-and-earn", icon: Share2 },
];

const bottomItems: SidebarItemConfig[] = [
  { label: "Manage Plan", href: "/manage-plan", icon: BadgeCheck },
];

const messagesCount = 2;

const SidebarItem = ({ label, href, icon: Icon, badge }: SidebarItemConfig) => {
  const router = useRouter();
  const isActive = href ? router.asPath === href : false;
  const content = (
    <>
      <Icon className="h-5 w-5 text-slate-700" />
      <span className="text-sm font-semibold text-slate-900">{label}</span>
      {badge ? (
        <span
          className={`ml-auto rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyles[badge]}`}
        >
          {badge}
        </span>
      ) : null}
      {label === "Messages" && messagesCount > 0 ? (
        <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
          {messagesCount}
        </span>
      ) : null}
    </>
  );

  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-slate-100 ${
    isActive ? "bg-slate-100" : ""
  }`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={className}>
      {content}
    </button>
  );
};

export const SideBar = () => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const clearSession = useAuthStore((state) => state.clearSession);
  const router = useRouter();

  useEffect(() => {
    if (!isMoreOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMoreOpen]);

  return (
    <aside className="fixed left-0 top-20 z-40 hidden h-[calc(100vh-80px)] w-[256px] flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex-1 overflow-y-auto px-3 py-6">
        <div className="space-y-1">
          {topItems.map((item) => (
            <SidebarItem key={item.label} {...item} />
          ))}
        </div>

        <div className="my-4 border-t border-slate-200" />

        <div className="space-y-1">
          {mainItems.slice(0, 5).map((item) => (
            <SidebarItem key={item.label} {...item} />
          ))}
          <PageItemGroup
            label="Sales"
            icon={DollarSign}
            items={[
              { label: "Sales Records", href: "/sales/records" },
              { label: "Transactions", href: "/sales/transactions" },
            ]}
          />
          {mainItems.slice(5).map((item) => (
            <SidebarItem key={item.label} {...item} />
          ))}
        </div>

        <div className="my-4 border-t border-slate-200" />

        <div className="space-y-1">
          {bottomItems.map((item) => (
            <SidebarItem key={item.label} {...item} />
          ))}
        </div>
      </div>

      <div ref={moreRef} className="relative border-t border-slate-200 px-3 py-4">
        {isMoreOpen ? (
          <div className="absolute bottom-16 left-3 w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <User className="h-5 w-5 text-slate-700" />
              Account
            </button>
            <button
              type="button"
              onClick={() => {
                clearSession();
                setIsMoreOpen(false);
                void router.push("/");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <LogOut className="h-5 w-5 text-slate-700" />
              Logout
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setIsMoreOpen((open) => !open)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <MoreVertical className="h-5 w-5 text-slate-500" />
          More
        </button>
      </div>
    </aside>
  );
};
