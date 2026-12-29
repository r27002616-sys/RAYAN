export type ActiveView = 'home' | 'admin';

interface TopNavProps {
  activeView: ActiveView;
  isAdminSignedIn: boolean;
  onNavigate: (view: ActiveView) => void;
  onOpenDeveloperContact: () => void;
}

export function TopNav({
  activeView,
  isAdminSignedIn,
  onNavigate,
  onOpenDeveloperContact,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-[64px] bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg md:text-xl font-bold text-[#0F5C4D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D]/40 rounded-md"
        >
          معلّمي
        </button>

        {/* Zone 2: Desktop single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B6472]"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'border-[#0F5C4D] text-[#111827] font-semibold'
                : 'border-transparent hover:text-[#111827]'
            }`}
          >
            الإعلانات
          </button>
          <button
            type="button"
            onClick={onOpenDeveloperContact}
            className="py-2 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-[#111827] transition-colors cursor-pointer"
          >
            انشر إعلانك
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'border-[#0F5C4D] text-[#111827] font-semibold'
                : 'border-transparent hover:text-[#111827]'
            }`}
          >
            {isAdminSignedIn ? 'لوحة المطور' : 'الإدارة'}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenDeveloperContact}
            className="min-h-[38px] md:min-h-[42px] px-3.5 md:px-4 rounded-xl bg-[#0F5C4D] text-white text-xs md:text-sm font-medium hover:bg-[#0B473B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D]/40"
          >
            تواصل مع المطور
          </button>
        </div>
      </div>
    </header>
  );
}
