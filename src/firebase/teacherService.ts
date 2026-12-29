import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_CONTACT_MESSAGE,
  FIELD_LIMITS,
  LESSON_TYPE_OPTIONS,
} from '../constants/options';
import { AppSettings, LessonType, TeacherAd, TeacherFormData } from '../types/teacher';
import { normalizeInternationalPhone } from '../utils/phone';
import { auth, db, handleFirestoreError, OperationType } from './config';

const TEACHERS_COLLECTION = 'teachers';
const SETTINGS_COLLECTION = 'settings';
const PUBLIC_SETTINGS_DOC_ID = 'public';

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) {
    return val.toDate();
  }
  return null;
}

function mapDocToTeacher(id: string, data: Record<string, unknown>): TeacherAd {
  return {
    id,
    teacherName: typeof data.teacherName === 'string' ? data.teacherName : '',
    subject: typeof data.subject === 'string' ? data.subject : '',
    level: typeof data.level === 'string' ? data.level : '',
    experienceYears: typeof data.experienceYears === 'string' ? data.experienceYears : '',
    nationality: typeof data.nationality === 'string' ? data.nationality : '',
    age: typeof data.age === 'number' ? data.age : 30,
    lessonType: (LESSON_TYPE_OPTIONS.includes(data.lessonType as LessonType)
      ? data.lessonType
      : 'أونلاين') as LessonType,
    phone: typeof data.phone === 'string' ? data.phone : '',
    city: typeof data.city === 'string' ? data.city : '',
    notes: typeof data.notes === 'string' ? data.notes : '',
    authorUid: typeof data.authorUid === 'string' ? data.authorUid : '',
    createdAt: toDateOrNull(data.createdAt),
    updatedAt: toDateOrNull(data.updatedAt),
  };
}

function sanitizeTeacherPayload(form: TeacherFormData) {
  const teacherName = form.teacherName.trim().slice(0, FIELD_LIMITS.teacherNameMax);
  const subject = form.subject.trim().slice(0, FIELD_LIMITS.subjectMax);
  const level = form.level.trim().slice(0, FIELD_LIMITS.levelMax);
  const experienceYears = form.experienceYears.trim().slice(0, FIELD_LIMITS.experienceMax);
  const nationality = form.nationality.trim().slice(0, FIELD_LIMITS.nationalityMax);
  const age = Math.trunc(Number(form.age));
  const lessonType = form.lessonType;
  const phone = normalizeInternationalPhone(form.countryCode, form.localPhone);
  const city = form.city.trim().slice(0, FIELD_LIMITS.cityMax);
  const notes = form.notes.trim().slice(0, FIELD_LIMITS.notesMax);

  if (teacherName.length < FIELD_LIMITS.teacherNameMin) {
    throw new Error('يرجى إدخال اسم المعلم (حرفان على الأقل).');
  }
  if (!subject || subject.length < FIELD_LIMITS.subjectMin) {
    throw new Error('يرجى اختيار المادة من القائمة.');
  }
  if (!level || level.length < FIELD_LIMITS.levelMin) {
    throw new Error('يرجى اختيار المستوى الدراسي.');
  }
  if (!experienceYears) {
    throw new Error('يرجى اختيار سنوات الخبرة.');
  }
  if (!nationality) {
    throw new Error('يرجى اختيار جنسية المعلم.');
  }
  if (!Number.isInteger(age) || age < FIELD_LIMITS.ageMin || age > FIELD_LIMITS.ageMax) {
    throw new Error(`يرجى اختيار عمر صحيح بين ${FIELD_LIMITS.ageMin} و ${FIELD_LIMITS.ageMax} سنة.`);
  }
  if (!LESSON_TYPE_OPTIONS.includes(lessonType)) {
    throw new Error('يرجى اختيار نوع الدرس.');
  }
  if (!FIELD_LIMITS.phonePattern.test(phone)) {
    throw new Error('يرجى إدخال رقم جوال صحيح (أرقام فقط مع مفتاح الدولة).');
  }

  return {
    teacherName,
    subject,
    level,
    experienceYears,
    nationality,
    age,
    lessonType,
    phone,
    city,
    notes,
  };
}

function generateSafeId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `ad_${Date.now()}_${randomPart}`;
}

export async function fetchTeachers(): Promise<TeacherAd[]> {
  try {
    // Explicit `where` matches Firestore security rule constraint without requiring a composite index
    const q = query(
      collection(db, TEACHERS_COLLECTION),
      where('lessonType', 'in', [...LESSON_TYPE_OPTIONS]),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      mapDocToTeacher(d.id, d.data() as Record<string, unknown>)
    );
    return items.sort((a, b) => {
      const timeA = a.createdAt ? a.createdAt.getTime() : 0;
      const timeB = b.createdAt ? b.createdAt.getTime() : 0;
      return timeB - timeA;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, TEACHERS_COLLECTION);
  }
}

export async function createTeacher(form: TeacherFormData): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('يجب تسجيل الدخول بحساب المطور أولاً.');
  }
  const clean = sanitizeTeacherPayload(form);
  const id = generateSafeId();
  const path = `${TEACHERS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, TEACHERS_COLLECTION, id), {
      ...clean,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTeacher(id: string, form: TeacherFormData): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('يجب تسجيل الدخول بحساب المطور أولاً.');
  }
  const clean = sanitizeTeacherPayload(form);
  const path = `${TEACHERS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, TEACHERS_COLLECTION, id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTeacher(id: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('يجب تسجيل الدخول بحساب المطور أولاً.');
  }
  const path = `${TEACHERS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, TEACHERS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAppSettings(): Promise<AppSettings> {
  const path = `${SETTINGS_COLLECTION}/${PUBLIC_SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, PUBLIC_SETTINGS_DOC_ID));
    if (!snap.exists()) {
      return {
        developerName: 'إدارة معلّمي',
        developerPhone: '',
        contactMessage: DEFAULT_CONTACT_MESSAGE,
      };
    }
    const data = snap.data() as Record<string, unknown>;
    return {
      developerName:
        typeof data.developerName === 'string' && data.developerName.trim()
          ? data.developerName
          : 'إدارة معلّمي',
      developerPhone: typeof data.developerPhone === 'string' ? data.developerPhone : '',
      contactMessage:
        typeof data.contactMessage === 'string' ? data.contactMessage : DEFAULT_CONTACT_MESSAGE,
      updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      updatedAt: toDateOrNull(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveAppSettings(input: {
  developerName: string;
  countryCode: string;
  localPhone: string;
  contactMessage: string;
}): Promise<AppSettings> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('يجب تسجيل الدخول بحساب المطور أولاً.');
  }

  const developerName =
    input.developerName.trim().slice(0, FIELD_LIMITS.developerNameMax) || 'إدارة معلّمي';
  const developerPhone = input.localPhone.trim()
    ? normalizeInternationalPhone(input.countryCode, input.localPhone)
    : '';
  const contactMessage =
    input.contactMessage.trim().slice(0, FIELD_LIMITS.contactMessageMax) || DEFAULT_CONTACT_MESSAGE;

  if (developerPhone && !FIELD_LIMITS.optionalPhonePattern.test(developerPhone)) {
    throw new Error('يرجى إدخال رقم واتساب صحيح للمطور أو ترك الحقل فارغاً.');
  }

  const path = `${SETTINGS_COLLECTION}/${PUBLIC_SETTINGS_DOC_ID}`;
  const docRef = doc(db, SETTINGS_COLLECTION, PUBLIC_SETTINGS_DOC_ID);
  const payload = {
    developerName,
    developerPhone,
    contactMessage,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, payload);
    }
    return {
      developerName,
      developerPhone,
      contactMessage,
      updatedBy: uid,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
