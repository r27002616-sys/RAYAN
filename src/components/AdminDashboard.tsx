import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ChevronDown,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { ADMIN_EMAIL, COUNTRY_CODES, FIELD_LIMITS } from '../constants/options';
import { AppSettings, TeacherAd, TeacherFormData } from '../types/teacher';
import { formatPhoneForDisplay, splitStoredPhone } from '../utils/phone';
import { TeacherFormModal } from './TeacherFormModal';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  teachers: TeacherAd[];
  settings: AppSettings;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveAd: (data: TeacherFormData, editingId: string | null) => Promise<void>;
  onDeleteAd: (id: string) => Promise<void>;
  onSaveSettings: (input: {
    developerName: string;
    countryCode: string;
    localPhone: string;
    contactMessage: string;
  }) => Promise<void>;
}

type AdminTab = 'ads' | 'settings';

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  teachers,
  settings,
  onSignIn,
  onSignOut,
  onSaveAd,
  onDeleteAd,
  onSaveSettings,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('ads');
  const [formOpen, setFormOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<TeacherAd | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeacherAd | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Settings form state
  const [devName, setDevName] = useState(settings.developerName);
  const [devCountryCode, setDevCountryCode] = useState('+966');
  const [devLocalPhone, setDevLocalPhone] = useState('');
  const [contactMessage, setContactMessage] = useState(settings.contactMessage);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  useEffect(() => {
    const split = splitStoredPhone(settings.developerPhone);
    setDevName(settings.developerName);
    setDevCountryCode(split.countryCode);
    setDevLocalPhone(split.localPhone);
    setContactMessage(settings.contactMessage);
  }, [settings]);

  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } catch {
      setAuthError('تعذر تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteAd(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleSettingsSubmit(e: FormEvent) {
    e.preventDefault();
    setSettingsFeedback(null);
    setSavingSettings(true);
    try {
      await onSaveSettings({
        developerName: devName,
        countryCode: devCountryCode,
        localPhone: devLocalPhone,
        contactMessage,
      });
      setSettingsFeedback('تم حفظ إعدادات التواصل بنجاح.');
    } catch (err) {
      const msg =
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'تعذر حفظ الإعدادات. يرجى التحقق من الرقم والمحاولة مجدداً.';
      setSettingsFeedback(msg);
    } finally {
      setSavingSettings(false);
    }
  }

  if (!authReady) {
    return (
      <section className="max-w-md mx-auto bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center">
        <p className="text-sm text-[#5B6472]">جاري التحقق من حالة الدخول...</p>
      </section>
    );
  }

  // Gate 1: Not signed in
  if (!user) {
    return (
      <section className="max-w-md mx-auto bg-white border border-[#E5E7EB] rounded-2xl p-6 md:p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#ECF5F2] text-[#0F5C4D] mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="mt-4 font-display text-xl font-semibold text-[#111827]">
          لوحة إدارة المطور
        </h1>
        <p className="mt-2 text-sm text-[#5B6472] leading-relaxed">
          هذه الصفحة محمية ومخصصة للمطور فقط لإضافة إعلانات المعلمين أو تعديلها أو حذفها.
        </p>

        {authError && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
          >
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="mt-6 w-full min-h-[48px] px-5 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium hover:bg-[#0B473B] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
        >
          {signingIn ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول بحساب Google'}
        </button>

        <p className="mt-4 text-xs text-[#6B7280] leading-relaxed">
          يتم التحقق من صلاحية الحساب تلقائياً عبر قواعد أمان قاعدة البيانات.
        </p>
      </section>
    );
  }

  // Gate 2: Signed in with a non-admin account
  if (!isAdmin) {
    return (
      <section className="max-w-md mx-auto bg-white border border-[#E5E7EB] rounded-2xl p-6 md:p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="mt-4 font-display text-xl font-semibold text-[#111827]">
          غير مصرح بالوصول
        </h1>
        <p className="mt-2 text-sm text-[#5B6472] leading-relaxed">
          الحساب الحالي (<span className="font-medium text-[#111827]" dir="ltr">{user.email}</span>) ليس حساب المطور المعتمد لإدارة الإعلانات.
        </p>
        <p className="mt-1 text-xs text-[#6B7280]" dir="ltr">
          {ADMIN_EMAIL}
        </p>
        <button
          type="button"
          onClick={() => onSignOut()}
          className="mt-6 w-full min-h-[46px] px-5 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F7F8FA] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج والتبديل لحساب آخر</span>
        </button>
      </section>
    );
  }

  const onlineCount = teachers.filter(
    (t) => t.lessonType === 'أونلاين' || t.lessonType === 'أونلاين وحضوري'
  ).length;
  const inPersonCount = teachers.filter(
    (t) => t.lessonType === 'حضوري' || t.lessonType === 'أونلاين وحضوري'
  ).length;

  return (
    <div className="space-y-5">
      {/* Admin Header Row */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold text-[#111827]">
            لوحة إدارة المطور
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5B6472] tabular-nums">
            {teachers.length} إعلان
            <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">·</span>
            {onlineCount} أونلاين
            <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">·</span>
            {inPersonCount} حضوري
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'ads' && (
            <button
              type="button"
              onClick={() => {
                setEditingAd(null);
                setFormOpen(true);
              }}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#0B473B] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إعلان جديد</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSignOut()}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white text-[#374151] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F7F8FA] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-[#ECEFF3] border border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => setActiveTab('ads')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'ads'
              ? 'bg-white text-[#0F5C4D] shadow-sm font-semibold'
              : 'text-[#5B6472] hover:text-[#111827]'
          }`}
        >
          إدارة الإعلانات
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-white text-[#0F5C4D] shadow-sm font-semibold'
              : 'text-[#5B6472] hover:text-[#111827]'
          }`}
        >
          إعدادات المطور
        </button>
      </div>

      {/* Tab 1: Ads Management */}
      {activeTab === 'ads' ? (
        teachers.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center">
            <h2 className="font-display text-base font-semibold text-[#111827]">
              لا توجد إعلانات حالياً
            </h2>
            <p className="mt-1.5 text-sm text-[#5B6472]">
              أضف أول إعلان معلم ليظهر فوراً لجميع المستخدمين.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingAd(null);
                setFormOpen(true);
              }}
              className="mt-5 min-h-[46px] px-5 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#0B473B] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة أول إعلان</span>
            </button>
          </div>
        ) : (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl divide-y divide-[#EEF0F3]">
            {teachers.map((ad) => (
              <div
                key={ad.id}
                className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#111827]">
                    {ad.teacherName}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#5B6472] leading-relaxed tabular-nums">
                    {ad.subject}
                    <span className="mx-1.5 text-[#CBD2D9]">·</span>
                    {ad.level}
                    <span className="mx-1.5 text-[#CBD2D9]">·</span>
                    {ad.lessonType}
                    <span className="mx-1.5 text-[#CBD2D9]">·</span>
                    {ad.nationality}
                    <span className="mx-1.5 text-[#CBD2D9]">·</span>
                    {ad.experienceYears}
                    <span className="mx-1.5 text-[#CBD2D9]">·</span>
                    {ad.age} سنة
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280] tabular-nums" dir="ltr">
                    {formatPhoneForDisplay(ad.phone)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAd(ad);
                      setFormOpen(true);
                    }}
                    className="flex-1 sm:flex-none min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4 text-[#0F5C4D]" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ad)}
                    className="flex-1 sm:flex-none min-h-[42px] px-3.5 rounded-xl border border-red-200 bg-white text-red-700 text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Tab 2: Developer Contact Settings */
        <form
          onSubmit={handleSettingsSubmit}
          className="max-w-xl bg-white border border-[#E5E7EB] rounded-2xl p-5 md:p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-base font-semibold text-[#111827]">
              بيانات زر «تواصل مع المطور»
            </h2>
            <p className="mt-1 text-xs text-[#5B6472] leading-relaxed">
              تظهر هذه البيانات لأي معلم يضغط زر نشر إعلان للتواصل معك عبر واتساب أو الاتصال.
            </p>
          </div>

          <div>
            <label htmlFor="dev-name" className="block text-xs font-medium text-[#374151] mb-1.5">
              اسم المطور أو الإدارة
            </label>
            <input
              id="dev-name"
              type="text"
              maxLength={FIELD_LIMITS.developerNameMax}
              value={devName}
              onChange={(e) => setDevName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
            />
          </div>

          <div>
            <label htmlFor="dev-phone" className="block text-xs font-medium text-[#374151] mb-1.5">
              رقم واتساب واتصال المطور
            </label>
            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-7 sm:col-span-8">
                <input
                  id="dev-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  placeholder="5xxxxxxxx"
                  value={devLocalPhone}
                  onChange={(e) => setDevLocalPhone(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 text-sm text-left text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 tabular-nums"
                />
              </div>
              <div className="col-span-5 sm:col-span-4 relative">
                <select
                  aria-label="مفتاح الدولة"
                  dir="ltr"
                  value={devCountryCode}
                  onChange={(e) => setDevCountryCode(e.target.value)}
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

          <div>
            <label htmlFor="dev-msg" className="block text-xs font-medium text-[#374151] mb-1.5">
              رسالة ترحيب قصيرة للمعلمين
            </label>
            <textarea
              id="dev-msg"
              rows={3}
              maxLength={FIELD_LIMITS.contactMessageMax}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-sm text-[#111827] focus:border-[#0F5C4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15 resize-none"
            />
          </div>

          {settingsFeedback && (
            <p className="text-sm font-medium text-[#0F5C4D]">{settingsFeedback}</p>
          )}

          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[46px] px-6 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium hover:bg-[#0B473B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {savingSettings ? 'جاري الحفظ...' : 'حفظ إعدادات التواصل'}
          </button>
        </form>
      )}

      {/* Add / Edit Modal */}
      <TeacherFormModal
        isOpen={formOpen}
        editingAd={editingAd}
        onClose={() => {
          setFormOpen(false);
          setEditingAd(null);
        }}
        onSubmit={onSaveAd}
      />

      {/* Delete Confirmation Modal (No window.confirm) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E5E7EB] p-5 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-modal-title" className="font-display text-lg font-semibold text-[#111827]">
              حذف الإعلان؟
            </h2>
            <p className="mt-2 text-sm text-[#5B6472] leading-relaxed">
              هل أنت متأكد من حذف إعلان <span className="font-medium text-[#111827]">{deleteTarget.teacherName}</span> لمادة {deleteTarget.subject}؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 min-h-[46px] rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {deleting ? 'جاري الحذف...' : 'نعم، احذف'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white text-[#374151] text-sm font-medium hover:bg-[#F7F8FA] transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
