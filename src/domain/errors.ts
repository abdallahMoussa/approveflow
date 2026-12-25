export type DomainErrorCode =
  | 'FORBIDDEN'
  | 'INVALID_MOVE'
  | 'REASON_REQUIRED'
  | 'TEXT_TOO_LONG'
  | 'COMMENT_REQUIRED'
  | 'NO_APPROVER'

/** A rule said no. The code is stable, so the interface can translate it. */
export class DomainError extends Error {
  constructor(readonly code: DomainErrorCode) {
    super(code)
    this.name = 'DomainError'
  }
}
