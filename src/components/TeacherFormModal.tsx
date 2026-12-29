import { FormEvent, useEffect, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import {
  AGE_OPTIONS,
  COUNTRY_CODES,
  EXPERIENCE_OPTIONS,
  FIELD_LIMITS,
  LESSON_TYPE_OPTIONS,
  LEVEL_OPTIONS,
  NATIONALITY_OPTIONS,
  SUBJECT_OPTIONS,
} from '../constants/options';
import { LessonType, TeacherAd, TeacherFormData } from '../types/teacher';
import { splitStoredPhone } from '../utils/phone';

interface TeacherFormModalProps {
  isOpen: boolean;
  editingAd: TeacherAd | null;
  onClose: () => void;
  onSubmit: (data: TeacherFormData, editingId: string | null) => Promise<void>;
}

const INITIAL_FORM: TeacherFormData = {
  teacherName: '',
  subject: SUBJECT_OPTIONS[0],
  level: LEVEL_OPTIONS[2],
  experienceYears: EXPERIENCE_OPTIONS[5],
  nationality: NATIONALITY_OPTIONS[0],
  age: 32,
  lessonType: 'أونلاين',
  countryCode: '+966',
  localPhone: '',
  city: '',
  notes: '',
};

export function TeacherFormModal({
  isOpen,
  editingAd,
  onClose,
  onSubmit,
}: TeacherFormModalProps) {
  const [form, setForm] = useState<TeacherFormData>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingAd) {
      const { countryCode, localPhone } = splitStoredPhone(editingAd.phone);
      setForm({
        teacherName: editingAd.teacherName,
        subject: editingAd.subject,
        level: editingAd.level,
        experienceYears: editingAd.experienceYears,
        nationality: editingAd.nationality,
        age: editingAd.age,
        lessonType: editingAd.lessonType,
        countryCode,
        localPhone,
        city: editingAd.city || '',
        notes: editingAd.notes || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [isOpen, editingAd]);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(form, editingAd ? editingAd.id : null);
      onClose();
    } catch (err) {
      const message =
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'تعذر حفظ الإعلان. تحقق من صحة البيانات وحاول مرة أخرى.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  const selectClass =
    'w-full min-h-[44px] appearance-none rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pr-3.5 pl-9 text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 transition-colors cursor-pointer';
  const inputClass =
    'w-full min-h-[44px] rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-form-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl max-h-[92vh] flex flex-col bg-white rounded-t-3xl md:rounded-2xl border border-[#E5E7EB] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-[#EEF0F3] flex items-center justify-between gap-4 shrink-0">
          <h2 id="teacher-form-title" className="font-display text-lg font-semibold text-[#111827]">
            {editingAd ? 'تعديل إعلان المعلم' : 'إضافة إعلان معلم جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Teacher Name */}
          <div>
            <label htmlFor="field-name" className="block text-xs font-medium text-[#374151] mb-1.5">
              اسم المعلم <span className="text-red-600">*</span>
            </label>
            <input
              id="field-name"
              type="text"
              required
              minLength={FIELD_LIMITS.teacherNameMin}
              maxLength={FIELD_LIMITS.teacherNameMax}
              placeholder="مثال: أ. عبدالله الحربي"
              value={form.teacherName}
              onChange={(e) => setForm({ ...form, teacherName: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Subject */}
            <div>
              <label htmlFor="field-subject" className="block text-xs font-medium text-[#374151] mb-1.5">
                المادة <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-subject"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className={selectClass}
                >
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>

            {/* Level */}
            <div>
              <label htmlFor="field-level" className="block text-xs font-medium text-[#374151] mb-1.5">
                المستوى <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-level"
                  required
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  className={selectClass}
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>

            {/* Experience Years */}
            <div>
              <label htmlFor="field-experience" className="block text-xs font-medium text-[#374151] mb-1.5">
                سنوات الخبرة <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-experience"
                  required
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  className={selectClass}
                >
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>

            {/* Nationality */}
            <div>
              <label htmlFor="field-nationality" className="block text-xs font-medium text-[#374151] mb-1.5">
                الجنسية <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-nationality"
                  required
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  className={selectClass}
                >
                  {NATIONALITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>

            {/* Age */}
            <div>
              <label htmlFor="field-age" className="block text-xs font-medium text-[#374151] mb-1.5">
                العمر <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-age"
                  required
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                  className={selectClass}
                >
                  {AGE_OPTIONS.map((age) => (
                    <option key={age} value={age}>
                      {age} سنة
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>

            {/* Lesson Type */}
            <div>
              <label htmlFor="field-lesson-type" className="block text-xs font-medium text-[#374151] mb-1.5">
                نوع الدرس <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="field-lesson-type"
                  required
                  value={form.lessonType}
                  onChange={(e) => setForm({ ...form, lessonType: e.target.value as LessonType })}
                  className={selectClass}
                >
                  {LESSON_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>
          </div>

          {/* Phone with Country Code */}
          <div>
            <label htmlFor="field-phone" className="block text-xs font-medium text-[#374151] mb-1.5">
              رقم جوال المعلم (واتساب واتصال) <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-7 sm:col-span-8">
                <input
                  id="field-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  required
                  placeholder="5xxxxxxxx"
                  value={form.localPhone}
                  onChange={(e) => setForm({ ...form, localPhone: e.target.value })}
                  className={`${inputClass} text-left tabular-nums`}
                />
              </div>
              <div className="col-span-5 sm:col-span-4 relative">
                <select
                  aria-label="مفتاح الدولة"
                  dir="ltr"
                  value={form.countryCode}
                  onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
                  className="w-full min-h-[44px] appearance-none rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-3 pr-7 text-xs sm:text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 cursor-pointer tabular-nums"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6472]"
                />
              </div>
            </div>
          </div>

          {/* Optional City */}
          <div>
            <label htmlFor="field-city" className="block text-xs font-medium text-[#374151] mb-1.5">
              المدينة (اختياري، مفيد للدروس الحضورية)
            </label>
            <input
              id="field-city"
              type="text"
              maxLength={FIELD_LIMITS.cityMax}
              placeholder="مثال: الرياض"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputClass}
            />
          </div>

          {/* Optional Notes */}
          <div>
            <label htmlFor="field-notes" className="block text-xs font-medium text-[#374151] mb-1.5">
              نبذة مختصرة (اختياري)
            </label>
            <textarea
              id="field-notes"
              rows={3}
              maxLength={FIELD_LIMITS.notesMax}
              placeholder="مثال: شرح مبسط وتأسيس قوي مع متابعة دورية للاختبارات."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 transition-colors resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 pb-2 pb-safe flex items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium hover:bg-[#0B473B] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
            >
              {submitting ? 'جاري الحفظ...' : editingAd ? 'حفظ التعديلات' : 'نشر الإعلان'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-5 rounded-xl border border-[#E5E7EB] bg-white text-[#374151] text-sm font-medium hover:bg-[#F7F8FA] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
