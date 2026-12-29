import { MessageCircle, Phone } from 'lucide-react';
import { TeacherAd } from '../types/teacher';
import { buildCallUrl, buildWhatsAppUrl } from '../utils/phone';

interface TeacherCardProps {
  ad: TeacherAd;
}

export function TeacherCard({ ad }: TeacherCardProps) {
  const prefillMessage = `السلام عليكم أستاذ/ة ${ad.teacherName}، رأيت إعلانك لمادة ${ad.subject} في تطبيق معلّمي وأرغب بالتفاصيل.`;
  const whatsappUrl = buildWhatsAppUrl(ad.phone, prefillMessage);
  const callUrl = buildCallUrl(ad.phone);

  return (
    <article className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between transition-colors hover:border-[#CBD2D9]">
      <div>
        {/* Primary title & unboxed quiet kicker */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#111827] leading-snug">
              {ad.teacherName}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#0F5C4D]">
              {ad.subject}
              <span className="mx-2 text-[#CBD2D9]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#5B6472] font-normal">{ad.lessonType}</span>
            </p>
          </div>
        </div>

        {/* Clean structured details without pill clutter */}
        <dl className="mt-4 pt-4 border-t border-[#EEF0F3] grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-[#5B6472]">المستوى</dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{ad.level}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5B6472]">سنوات الخبرة</dt>
            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">
              {ad.experienceYears}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5B6472]">الجنسية</dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{ad.nationality}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5B6472]">العمر</dt>
            <dd className="mt-0.5 font-medium text-[#111827] tabular-nums">{ad.age} سنة</dd>
          </div>
          {ad.city ? (
            <div className="col-span-2">
              <dt className="text-xs text-[#5B6472]">المدينة</dt>
              <dd className="mt-0.5 font-medium text-[#111827]">{ad.city}</dd>
            </div>
          ) : null}
        </dl>

        {ad.notes ? (
          <p className="mt-3.5 pt-3 border-t border-[#EEF0F3] text-sm text-[#5B6472] leading-relaxed">
            {ad.notes}
          </p>
        ) : null}
      </div>

      {/* Contact Actions */}
      <div className="mt-5 pt-4 border-t border-[#EEF0F3] flex items-center gap-2.5">
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#15803D] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#166534] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <MessageCircle className="w-[18px] h-[18px] shrink-0" />
            <span>تواصل واتساب</span>
          </a>
        ) : (
          <span className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#EEF0F3] text-[#5B6472] text-sm inline-flex items-center justify-center">
            الرقم غير متاح
          </span>
        )}

        {callUrl ? (
          <a
            href={callUrl}
            aria-label={`اتصال بـ ${ad.teacherName}`}
            className="min-h-[46px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F7F8FA] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <Phone className="w-[17px] h-[17px] text-[#0F5C4D] shrink-0" />
            <span>اتصال</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
