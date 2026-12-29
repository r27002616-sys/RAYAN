import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { BookOpen, RefreshCw } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { BottomNav } from './components/BottomNav';
import { DeveloperContactSheet } from './components/DeveloperContactSheet';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FilterBar } from './components/FilterBar';
import { TeacherCard } from './components/TeacherCard';
import { ActiveView, TopNav } from './components/TopNav';
import {
  DEFAULT_CONTACT_MESSAGE,
  NATIONALITY_OPTIONS,
  SUBJECT_OPTIONS,
} from './constants/options';
import {
  auth,
  googleProvider,
  isBootstrappedAdmin,
  testConnection,
} from './firebase/config';
import {
  createTeacher,
  deleteTeacher,
  fetchAppSettings,
  fetchTeachers,
  saveAppSettings,
  updateTeacher,
} from './firebase/teacherService';
import { AppSettings, FilterState, TeacherAd, TeacherFormData } from './types/teacher';

const HERO_BANNER_SRC = '/src/assets/images/hero_arabic_learning_1798566175295.jpg';

const EMPTY_FILTERS: FilterState = {
  subject: '',
  nationality: '',
  lessonType: '',
};

const DEFAULT_SETTINGS: AppSettings = {
  developerName: 'إدارة معلّمي',
  developerPhone: '',
  contactMessage: DEFAULT_CONTACT_MESSAGE,
};

function AppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [teachers, setTeachers] = useState<TeacherAd[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [developerSheetOpen, setDeveloperSheetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdmin = isBootstrappedAdmin(user);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [adsList, appSettings] = await Promise.all([
        fetchTeachers(),
        fetchAppSettings(),
      ]);
      setTeachers(adsList);
      setSettings(appSettings);
    } catch {
      setLoadError('تعذر تحميل الإعلانات حالياً. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Combine predefined options with any existing values in Firestore
  const availableSubjects = useMemo(() => {
    const set = new Set<string>(SUBJECT_OPTIONS);
    teachers.forEach((t) => t.subject && set.add(t.subject));
    return Array.from(set);
  }, [teachers]);

  const availableNationalities = useMemo(() => {
    const set = new Set<string>(NATIONALITY_OPTIONS);
    teachers.forEach((t) => t.nationality && set.add(t.nationality));
    return Array.from(set);
  }, [teachers]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((ad) => {
      if (filters.subject && ad.subject !== filters.subject) return false;
      if (filters.nationality && ad.nationality !== filters.nationality) return false;
      if (filters.lessonType === 'أونلاين') {
        return ad.lessonType === 'أونلاين' || ad.lessonType === 'أونلاين وحضوري';
      }
      if (filters.lessonType === 'حضوري') {
        return ad.lessonType === 'حضوري' || ad.lessonType === 'أونلاين وحضوري';
      }
      return true;
    });
  }, [teachers, filters]);

  async function handleSignIn() {
    await signInWithPopup(auth, googleProvider);
  }

  async function handleSignOut() {
    await signOut(auth);
    showToast('تم تسجيل الخروج بنجاح.');
  }

  async function handleSaveAd(data: TeacherFormData, editingId: string | null) {
    if (editingId) {
      await updateTeacher(editingId, data);
      showToast('تم تحديث الإعلان بنجاح.');
    } else {
      await createTeacher(data);
      showToast('تم نشر الإعلان الجديد بنجاح.');
    }
    const updated = await fetchTeachers();
    setTeachers(updated);
  }

  async function handleDeleteAd(id: string) {
    await deleteTeacher(id);
    setTeachers((prev) => prev.filter((item) => item.id !== id));
    showToast('تم حذف الإعلان.');
  }

  async function handleSaveSettings(input: {
    developerName: string;
    countryCode: string;
    localPhone: string;
    contactMessage: string;
  }) {
    const saved = await saveAppSettings(input);
    setSettings(saved);
    showToast('تم حفظ بيانات تواصل المطور.');
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col">
      <TopNav
        activeView={activeView}
        isAdminSignedIn={isAdmin}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDeveloperContact={() => setDeveloperSheetOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-24 md:pb-12">
        {activeView === 'home' ? (
          <div className="space-y-5 md:space-y-6">
            {/* Clean Editorial Hero Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#0F5C4D] min-h-[168px] md:min-h-[210px] flex items-end">
              {!heroImgFailed ? (
                <img
                  src={HERO_BANNER_SRC}
                  alt="مكتب دراسة هادئ"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-l from-[#0F5C4D] via-[#134E4A] to-[#0B3D35]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/15"
              />

              <div className="relative z-10 w-full p-5 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-white leading-snug">
                    دليل المعلمين الخصوصيين
                  </h1>
                  <p className="mt-1.5 text-sm md:text-base text-white/90 leading-relaxed">
                    تصفح إعلانات المعلمين حسب المادة والجنسية ونوع الدرس، وتواصل معهم مباشرة عبر واتساب.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDeveloperSheetOpen(true)}
                  className="self-start md:self-auto min-h-[44px] px-4 rounded-xl bg-white text-[#0F5C4D] text-sm font-semibold hover:bg-[#F2F4F7] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  هل أنت معلم؟ انشر إعلانك
                </button>
              </div>
            </section>

            {/* Filters */}
            <FilterBar
              filters={filters}
              subjectOptions={availableSubjects}
              nationalityOptions={availableNationalities}
              resultCount={filteredTeachers.length}
              totalCount={teachers.length}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY_FILTERS)}
            />

            {/* Feed States */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-white border border-[#E5E7EB] rounded-2xl p-5 animate-pulse space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="h-5 w-2/3 bg-[#E5E7EB] rounded" />
                      <div className="h-4 w-1/2 bg-[#EEF0F3] rounded" />
                    </div>
                    <div className="pt-4 border-t border-[#EEF0F3] grid grid-cols-2 gap-3">
                      <div className="h-9 bg-[#F2F4F7] rounded" />
                      <div className="h-9 bg-[#F2F4F7] rounded" />
                      <div className="h-9 bg-[#F2F4F7] rounded" />
                      <div className="h-9 bg-[#F2F4F7] rounded" />
                    </div>
                    <div className="h-11 bg-[#E5E7EB] rounded-xl" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center">
                <p className="text-sm text-[#374151]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="mt-4 min-h-[44px] px-4 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#0B473B] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#F2F4F7] text-[#5B6472] mx-auto flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="mt-4 font-display text-base font-semibold text-[#111827]">
                  {teachers.length === 0
                    ? 'لا توجد إعلانات منشورة بعد'
                    : 'لا توجد نتائج مطابقة للتصفية'}
                </h2>
                <p className="mt-1.5 text-sm text-[#5B6472] max-w-md mx-auto leading-relaxed">
                  {teachers.length === 0
                    ? 'يمكن للمطور إضافة أول إعلان معلم من صفحة الإدارة، أو يمكن للمعلمين التواصل مع المطور لنشر إعلانهم.'
                    : 'جرّب تغيير خيارات المادة أو الجنسية أو نوع الدرس، أو امسح التصفية لعرض جميع الإعلانات.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {teachers.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setFilters(EMPTY_FILTERS)}
                      className="min-h-[44px] px-5 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium hover:bg-[#0B473B] transition-colors cursor-pointer"
                    >
                      عرض جميع الإعلانات
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setDeveloperSheetOpen(true)}
                        className="min-h-[44px] px-5 rounded-xl bg-[#0F5C4D] text-white text-sm font-medium hover:bg-[#0B473B] transition-colors cursor-pointer"
                      >
                        تواصل مع المطور
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('admin')}
                        className="min-h-[44px] px-5 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] text-sm font-medium hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                      >
                        دخول المطور
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTeachers.map((ad) => (
                  <TeacherCard key={ad.id} ad={ad} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <AdminDashboard
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            teachers={teachers}
            settings={settings}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveAd={handleSaveAd}
            onDeleteAd={handleDeleteAd}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-[#E5E7EB] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4 text-xs text-[#5B6472]">
          <p>معلّمي — دليل إعلانات المعلمين الخصوصيين</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setDeveloperSheetOpen(true)}
              className="hover:text-[#111827] transition-colors cursor-pointer"
            >
              تواصل مع المطور
            </button>
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="hover:text-[#111827] transition-colors cursor-pointer"
            >
              صفحة الإدارة
            </button>
          </div>
        </div>
      </footer>

      <BottomNav
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDeveloperContact={() => setDeveloperSheetOpen(true)}
      />

      <DeveloperContactSheet
        isOpen={developerSheetOpen}
        settings={settings}
        onClose={() => setDeveloperSheetOpen(false)}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#111827] text-white text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
