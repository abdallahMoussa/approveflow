import type { Role } from '@/domain/roles'
import type { Department, User } from '@/domain/types'

/** Invented people at an invented company. The directory never changes in the demo. */
export const DEPARTMENTS: readonly Department[] = [
  { id: 'design', name: { en: 'Design', ar: 'التصميم' } },
  { id: 'engineering', name: { en: 'Engineering', ar: 'الهندسة' } },
  { id: 'marketing', name: { en: 'Marketing', ar: 'التسويق' } },
  { id: 'operations', name: { en: 'Operations', ar: 'العمليات' } },
  { id: 'finance', name: { en: 'Finance', ar: 'المالية' } },
]

const DEFAULTS = { managerId: null, backupApproverId: null, isAway: false }

export const USERS: readonly User[] = [
  {
    ...DEFAULTS,
    id: 'user-ines',
    name: { en: 'Ines Calder', ar: 'إيناس كالدر' },
    jobTitle: { en: 'Finance director', ar: 'المديرة المالية' },
    role: 'admin',
    departmentId: 'finance',
  },
  {
    ...DEFAULTS,
    id: 'user-ruben',
    name: { en: 'Ruben Hale', ar: 'روبن هيل' },
    jobTitle: { en: 'Operations director', ar: 'مدير العمليات' },
    role: 'admin',
    departmentId: 'operations',
  },
  {
    ...DEFAULTS,
    id: 'user-tomas',
    name: { en: 'Tomas Arden', ar: 'توماس أردن' },
    jobTitle: { en: 'Head of design', ar: 'رئيس قسم التصميم' },
    role: 'manager',
    departmentId: 'design',
  },
  {
    ...DEFAULTS,
    id: 'user-leila',
    name: { en: 'Leila Novak', ar: 'ليلى نوفاك' },
    jobTitle: { en: 'Head of engineering', ar: 'رئيسة قسم الهندسة' },
    role: 'manager',
    departmentId: 'engineering',
    // Shows the backup rule: requests from Engineering go to Tomas.
    backupApproverId: 'user-tomas',
    isAway: true,
  },
  {
    ...DEFAULTS,
    id: 'user-owen',
    name: { en: 'Owen Marsh', ar: 'أوين مارش' },
    jobTitle: { en: 'Head of marketing', ar: 'رئيس قسم التسويق' },
    role: 'manager',
    departmentId: 'marketing',
  },
  {
    ...DEFAULTS,
    id: 'user-maya',
    name: { en: 'Maya Lindqvist', ar: 'مايا ليندكفيست' },
    jobTitle: { en: 'Product designer', ar: 'مصممة منتجات' },
    role: 'employee',
    departmentId: 'design',
    managerId: 'user-tomas',
  },
  {
    ...DEFAULTS,
    id: 'user-jonas',
    name: { en: 'Jonas Weir', ar: 'يوناس وير' },
    jobTitle: { en: 'Illustrator', ar: 'رسام توضيحي' },
    role: 'employee',
    departmentId: 'design',
    managerId: 'user-tomas',
  },
  {
    ...DEFAULTS,
    id: 'user-priya',
    name: { en: 'Priya Solberg', ar: 'بريا سولبرغ' },
    jobTitle: { en: 'Frontend engineer', ar: 'مهندسة واجهات' },
    role: 'employee',
    departmentId: 'engineering',
    managerId: 'user-leila',
  },
  {
    ...DEFAULTS,
    id: 'user-ali',
    name: { en: 'Ali Moreno', ar: 'علي مورينو' },
    jobTitle: { en: 'Platform engineer', ar: 'مهندس منصات' },
    role: 'employee',
    departmentId: 'engineering',
    managerId: 'user-leila',
  },
  {
    ...DEFAULTS,
    id: 'user-sofia',
    name: { en: 'Sofia Brandt', ar: 'صوفيا برانت' },
    jobTitle: { en: 'Content lead', ar: 'مسؤولة المحتوى' },
    role: 'employee',
    departmentId: 'marketing',
    managerId: 'user-owen',
  },
  {
    ...DEFAULTS,
    id: 'user-noah',
    name: { en: 'Noah Keller', ar: 'نوح كيلر' },
    jobTitle: { en: 'Events coordinator', ar: 'منسق فعاليات' },
    role: 'employee',
    departmentId: 'marketing',
    managerId: 'user-owen',
  },
  {
    ...DEFAULTS,
    // Has no manager, so these requests go straight to an Admin.
    id: 'user-hana',
    name: { en: 'Hana Virtanen', ar: 'هنا فيرتانن' },
    jobTitle: { en: 'Office coordinator', ar: 'منسقة المكتب' },
    role: 'employee',
    departmentId: 'operations',
  },
]

export function findUser(id: string): User | null {
  return USERS.find((user) => user.id === id) ?? null
}

export function getUser(id: string): User {
  const user = findUser(id)
  if (!user) throw new Error(`Unknown user ${id}`)
  return user
}

export function getDepartment(id: string): Department {
  const department = DEPARTMENTS.find((item) => item.id === id)
  if (!department) throw new Error(`Unknown department ${id}`)
  return department
}

/** The person a visitor becomes for each role. */
export const DEMO_USERS: Record<Role, User> = {
  employee: getUser('user-maya'),
  manager: getUser('user-tomas'),
  admin: getUser('user-ines'),
}
