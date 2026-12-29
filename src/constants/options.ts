import { LessonType } from '../types/teacher';

export const ADMIN_EMAIL = 'r27002616@gmail.com';

// Validation constants synchronized verbatim with firebase-blueprint.json
export const FIELD_LIMITS = {
  teacherNameMin: 2,
  teacherNameMax: 80,
  subjectMin: 2,
  subjectMax: 60,
  levelMin: 2,
  levelMax: 60,
  experienceMin: 1,
  experienceMax: 40,
  nationalityMin: 2,
  nationalityMax: 40,
  ageMin: 22,
  ageMax: 70,
  phoneMin: 8,
  phoneMax: 20,
  phonePattern: /^\+?[0-9]{8,18}$/,
  optionalPhonePattern: /^(\+?[0-9]{8,18})?$/,
  cityMax: 50,
  notesMax: 280,
  developerNameMin: 1,
  developerNameMax: 60,
  contactMessageMax: 240,
} as const;

export const SUBJECT_OPTIONS: readonly string[] = [
  'الرياضيات',
  'اللغة الإنجليزية',
  'اللغة العربية',
  'الفيزياء',
  'الكيمياء',
  'الأحياء',
  'العلوم',
  'الحاسب الآلي',
  'القدرات والتحصيلي',
  'التأسيس والقراءة',
  'الدراسات الإسلامية',
  'القرآن الكريم والتجويد',
  'اللغة الفرنسية',
  'اللغة الصينية',
  'المحاسبة والاقتصاد',
  'التاريخ والجغرافيا',
  'مواد أخرى',
];

export const LEVEL_OPTIONS: readonly string[] = [
  'التأسيس ورياض الأطفال',
  'المرحلة الابتدائية',
  'المرحلة المتوسطة',
  'المرحلة الثانوية',
  'المرحلة الجامعية',
  'القدرات والتحصيلي',
  'محادثة وتطوير مهارات',
  'جميع المراحل',
];

export const EXPERIENCE_OPTIONS: readonly string[] = [
  'أقل من سنة',
  'سنة واحدة',
  'سنتان',
  '3 سنوات',
  '4 سنوات',
  '5 سنوات',
  '6 سنوات',
  '7 سنوات',
  '8 سنوات',
  '9 سنوات',
  '10 سنوات',
  '11 - 15 سنة',
  'أكثر من 15 سنة',
];

export const NATIONALITY_OPTIONS: readonly string[] = [
  'سعودي',
  'مصري',
  'أردني',
  'سوري',
  'سوداني',
  'فلسطيني',
  'تونسي',
  'مغربي',
  'لبناني',
  'يمني',
  'عراقي',
  'كويتي',
  'إماراتي',
  'قطري',
  'بحريني',
  'عماني',
  'بريطاني',
  'أمريكي',
  'هندي',
  'باكستاني',
  'فلبيني',
  'أخرى',
];

export const LESSON_TYPE_OPTIONS: readonly LessonType[] = [
  'أونلاين',
  'حضوري',
  'أونلاين وحضوري',
];

export const AGE_OPTIONS: readonly number[] = Array.from(
  { length: FIELD_LIMITS.ageMax - FIELD_LIMITS.ageMin + 1 },
  (_, idx) => FIELD_LIMITS.ageMin + idx
);

export const COUNTRY_CODES: readonly { code: string; label: string }[] = [
  { code: '+966', label: 'السعودية (+966)' },
  { code: '+971', label: 'الإمارات (+971)' },
  { code: '+965', label: 'الكويت (+965)' },
  { code: '+974', label: 'قطر (+974)' },
  { code: '+973', label: 'البحرين (+973)' },
  { code: '+968', label: 'عُمان (+968)' },
  { code: '+20', label: 'مصر (+20)' },
  { code: '+962', label: 'الأردن (+962)' },
  { code: '+963', label: 'سوريا (+963)' },
  { code: '+249', label: 'السودان (+249)' },
  { code: '+967', label: 'اليمن (+967)' },
  { code: '+961', label: 'لبنان (+961)' },
  { code: '+216', label: 'تونس (+216)' },
  { code: '+212', label: 'المغرب (+212)' },
  { code: '+970', label: 'فلسطين (+970)' },
  { code: '+964', label: 'العراق (+964)' },
];

export const DEFAULT_CONTACT_MESSAGE =
  'إذا كنت معلماً وترغب بنشر إعلانك في الدليل، تواصل مع المطور مباشرة وسيتولى إضافته بعد مراجعة التفاصيل.';
