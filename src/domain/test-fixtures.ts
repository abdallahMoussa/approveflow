import type { PurchaseRequest, User } from './types'

/** Small builders for tests. Each test states only the fields it cares about. */
export function buildUser(id: string, overrides: Partial<User> = {}): User {
  return {
    id,
    name: { en: id, ar: id },
    jobTitle: { en: 'Tester', ar: 'Tester' },
    role: 'employee',
    departmentId: 'design',
    managerId: null,
    backupApproverId: null,
    isAway: false,
    ...overrides,
  }
}

export const employee = buildUser('employee', { managerId: 'manager' })
export const manager = buildUser('manager', {
  role: 'manager',
  backupApproverId: 'backup',
})
export const backup = buildUser('backup', { role: 'manager' })
export const admin = buildUser('admin', { role: 'admin' })
export const secondAdmin = buildUser('second-admin', { role: 'admin' })

export const team = [employee, manager, backup, admin, secondAdmin]

export function buildRequest(overrides: Partial<PurchaseRequest> = {}): PurchaseRequest {
  return {
    id: 'PR-1',
    requesterId: employee.id,
    departmentId: 'design',
    title: 'Monitors',
    reason: 'For the new desks',
    neededBy: '2026-02-01',
    items: [{ name: 'Monitor', quantity: 1, unitPriceCents: 300_00 }],
    supplier: 'Fjord Supply',
    attachmentName: null,
    status: 'draft',
    currentApproverId: null,
    createdAt: '2026-01-01T09:00:00.000Z',
    submittedAt: null,
    activity: [],
    ...overrides,
  }
}
