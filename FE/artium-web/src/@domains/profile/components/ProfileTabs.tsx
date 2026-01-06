import { ProfileTabKey } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface ProfileTabsProps {
  tabs: Array<{ key: ProfileTabKey; label: string }>;
  activeTab: ProfileTabKey;
  onTabChange: (tab: ProfileTabKey) => void;
}

export const ProfileTabs = ({ tabs, activeTab, onTabChange }: ProfileTabsProps) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={cn(
              "px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-colors",
              activeTab === tab.key
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100",
            )}
          >
            {tab.label.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
};
