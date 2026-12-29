import { ChevronDown, RotateCcw } from 'lucide-react';
import { FilterState } from '../types/teacher';

interface FilterBarProps {
  filters: FilterState;
  subjectOptions: string[];
  nationalityOptions: string[];
  resultCount: number;
  totalCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

const LESSON_FILTER_OPTIONS: { value: FilterState['lessonType']; label: string }[] = [
  { value: '', label: 'الكل' },
  { value: 'أونلاين', label: 'أونلاين' },
  { value: 'حضوري', label: 'حضوري' },
];

export function FilterBar({
  filters,
  subjectOptions,
  nationalityOptions,
  resultCount,
  totalCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasActiveFilters = Boolean(filters.subject || filters.nationality || filters.lessonType);

  return (
    <section
      aria-label="تصفية الإعلانات"
      className="bg-white border border-[#E5E7EB] rounded-2xl p-4 md:p-5"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 md:gap-4 items-end">
        {/* Subject Dropdown */}
        <div className="md:col-span-4">
          <label
            htmlFor="filter-subject"
            className="block text-xs font-medium text-[#5B6472] mb-1.5"
          >
            المادة
          </label>
          <div className="relative">
            <select
              id="filter-subject"
              value={filters.subject}
              onChange={(e) => onChange({ ...filters, subject: e.target.value })}
              className="w-full min-h-[44px] appearance-none rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pr-3.5 pl-9 text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 transition-colors cursor-pointer"
            >
              <option value="">جميع المواد</option>
              {subjectOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
            />
          </div>
        </div>

        {/* Nationality Dropdown */}
        <div className="md:col-span-4">
          <label
            htmlFor="filter-nationality"
            className="block text-xs font-medium text-[#5B6472] mb-1.5"
          >
            الجنسية
          </label>
          <div className="relative">
            <select
              id="filter-nationality"
              value={filters.nationality}
              onChange={(e) => onChange({ ...filters, nationality: e.target.value })}
              className="w-full min-h-[44px] appearance-none rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pr-3.5 pl-9 text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 transition-colors cursor-pointer"
            >
              <option value="">جميع الجنسيات</option>
              {nationalityOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
            />
          </div>
        </div>

        {/* Lesson Type Segmented Control */}
        <div className="md:col-span-4">
          <span className="block text-xs font-medium text-[#5B6472] mb-1.5">نوع الدرس</span>
          <div
            role="group"
            aria-label="تصفية حسب نوع الدرس"
            className="grid grid-cols-3 gap-1 p-1 min-h-[44px] rounded-xl bg-[#F2F4F7] border border-[#E5E7EB]"
          >
            {LESSON_FILTER_OPTIONS.map((opt) => {
              const active = filters.lessonType === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChange({ ...filters, lessonType: opt.value })}
                  className={`min-h-[34px] rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F5C4D] shadow-sm font-semibold'
                      : 'text-[#5B6472] hover:text-[#111827]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results count & reset row */}
      <div className="mt-3.5 pt-3 border-t border-[#EEF0F3] flex items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-[#5B6472] tabular-nums">
          {hasActiveFilters
            ? `عرض ${resultCount} من أصل ${totalCount} إعلان`
            : `${totalCount} ${totalCount === 1 ? 'إعلان متاح' : totalCount === 2 ? 'إعلانان متاحان' : 'إعلانات متاحة'}`}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs font-medium text-[#0F5C4D] hover:bg-[#ECF5F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح التصفية</span>
          </button>
        )}
      </div>
    </section>
  );
}
