import { ProfileTabKey } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface ProfileTabsProps {
  tabs: Array<{ key: ProfileTabKey; label: string }>;
  activeTab: ProfileTabKey;
  onTabChange: (tab: ProfileTabKey) => void;
}

export const ProfileTabs = ({ tabs, activeTab, onTabChange }: ProfileTabsProps) => {
  return (
    <div className="flex w-full justify-center">
      <div className="flex w-full items-center justify-center gap-6 px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto lg:gap-12">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={cn(
                "px-5 py-2 text-base font-semibold uppercase tracking-tight rounded-full transition-all",
                isActive
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-800 hover:bg-slate-100",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
