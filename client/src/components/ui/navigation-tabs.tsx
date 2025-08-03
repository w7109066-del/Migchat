import { Button } from "@/components/ui/button";

interface Tab {
  id: string;
  label: string;
}

interface NavigationTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export default function NavigationTabs({ tabs, activeTab, onTabChange }: NavigationTabsProps) {
  return (
    <div className="bg-blue-500 border-b border-white/20">
      <div className="flex">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            variant="ghost"
            className={`flex-1 py-3 rounded-none transition-all duration-200 ${
              activeTab === tab.id
                ? "tab-active text-white border-b-4 border-cyan-400"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {tab.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
