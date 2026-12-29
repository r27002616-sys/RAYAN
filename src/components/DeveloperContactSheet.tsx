import { MessageCircle, Phone, X } from 'lucide-react';
import { AppSettings } from '../types/teacher';
import { buildCallUrl, buildWhatsAppUrl, formatPhoneForDisplay } from '../utils/phone';

interface DeveloperContactSheetProps {
  isOpen: boolean;
  settings: AppSettings;
  onClose: () => void;
}

export function DeveloperContactSheet({
  isOpen,
  settings,
  onClose,
}: DeveloperContactSheetProps) {
  if (!isOpen) return null;

  const message =
    'السلام عليكم، أنا معلم وأرغب بنشر إعلاني في تطبيق معلّمي. هذه تفاصيل الإعلان:';
  const whatsappUrl = buildWhatsAppUrl(settings.developerPhone, message);
  const callUrl = buildCallUrl(settings.developerPhone);
  const displayPhone = formatPhoneForDisplay(settings.developerPhone);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="developer-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-2xl border border-[#E5E7EB] p-5 md:p-6 pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden w-10 h-1.5 bg-[#D1D5DB] rounded-full mx-auto mb-4" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="developer-sheet-title"
              className="font-display text-lg font-semibold text-[#111827]"
            >
              تواصل مع المطور لنشر إعلانك
            </h2>
            <p className="mt-1 text-xs text-[#5B6472]">{settings.developerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] -mt-2 -ml-2 flex items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] hover:text-[#111827] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#374151] leading-relaxed">
          {settings.contactMessage}
        </p>

        <div className="mt-4 pt-4 border-t border-[#EEF0F3] text-xs text-[#5B6472] space-y-1.5">
          <p className="font-medium text-[#111827]">البيانات المطلوبة لنشر الإعلان:</p>
          <p>اسم المعلم · المادة · المستوى · سنوات الخبرة · الجنسية · العمر · أونلاين أو حضوري · رقم الجوال</p>
        </div>

        {whatsappUrl || callUrl ? (
          <div className="mt-5 space-y-2.5">
            {displayPhone ? (
              <p className="text-center text-sm font-medium text-[#111827] tabular-nums" dir="ltr">
                {displayPhone}
              </p>
            ) : null}
            <div className="flex flex-col sm:flex-row gap-2.5">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#15803D] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#166534] active:scale-[0.98] transition-all"
                >
                  <MessageCircle className="w-[18px] h-[18px]" />
                  <span>مراسلة عبر واتساب</span>
                </a>
              )}
              {callUrl && (
                <a
                  href={callUrl}
                  className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F7F8FA] active:scale-[0.98] transition-all"
                >
                  <Phone className="w-[18px] h-[18px] text-[#0F5C4D]" />
                  <span>اتصال مباشر</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 p-4 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] text-sm text-[#5B6472] leading-relaxed">
            لم يتم إضافة رقم تواصل المطور بعد. يمكن للمطور إضافته وتحديثه من صفحة الإدارة ← إعدادات المطور.
          </div>
        )}
      </div>
    </div>
  );
}
