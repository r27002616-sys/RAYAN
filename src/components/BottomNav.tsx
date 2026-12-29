import { LayoutGrid, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { ActiveView } from './TopNav';

interface BottomNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenDeveloperContact: () => void;
}

export function BottomNav({
  activeView,
  onNavigate,
  onOpenDeveloperContact,
}: BottomNavProps) {
  return (
    <nav
      aria-label="التنقل السفلي"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-safe"
    >
      <div className="grid grid-cols-3 h-[58px]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            activeView === 'home' ? 'text-[#0F5C4D] font-semibold' : 'text-[#5B6472]'
          }`}
        >
          <LayoutGrid className="w-[21px] h-[21px]" strokeWidth={activeView === 'home' ? 2.2 : 1.8} />
          <span className="text-[11px] leading-none whitespace-nowrap">الإعلانات</span>
        </button>

        <button
          type="button"
          onClick={onOpenDeveloperContact}
          className="flex flex-col items-center justify-center gap-1 min-h-[44px] text-[#5B6472] active:text-[#0F5C4D] transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-[21px] h-[21px]" strokeWidth={1.8} />
          <span className="text-[11px] leading-none whitespace-nowrap">انشر إعلانك</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            activeView === 'admin' ? 'text-[#0F5C4D] font-semibold' : 'text-[#5B6472]'
          }`}
        >
          <ShieldCheck className="w-[21px] h-[21px]" strokeWidth={activeView === 'admin' ? 2.2 : 1.8} />
          <span className="text-[11px] leading-none whitespace-nowrap">الإدارة</span>
        </button>
      </div>
    </nav>
  );
}
