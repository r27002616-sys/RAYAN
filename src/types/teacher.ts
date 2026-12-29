export type LessonType = 'أونلاين' | 'حضوري' | 'أونلاين وحضوري';

export interface TeacherAd {
  id: string;
  teacherName: string;
  subject: string;
  level: string;
  experienceYears: string;
  nationality: string;
  age: number;
  lessonType: LessonType;
  phone: string;
  city?: string;
  notes?: string;
  authorUid: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface TeacherFormData {
  teacherName: string;
  subject: string;
  level: string;
  experienceYears: string;
  nationality: string;
  age: number;
  lessonType: LessonType;
  countryCode: string;
  localPhone: string;
  city: string;
  notes: string;
}

export interface AppSettings {
  developerName: string;
  developerPhone: string;
  contactMessage: string;
  updatedBy?: string;
  updatedAt?: Date | null;
}

export interface FilterState {
  subject: string;
  nationality: string;
  lessonType: '' | 'أونلاين' | 'حضوري';
}
