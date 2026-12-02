/**
 * Values of User.role. Better Auth's admin plugin only treats "admin" as an
 * admin; "press" (RR. PP.) is ours: it opens the Instagram panel and nothing else.
 */
export const ROLES = { user: "user", press: "press", admin: "admin" } as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** A stored role, with anything unknown read as a plain driver. */
export function toRole(value: unknown): Role {
  return value === ROLES.admin || value === ROLES.press ? value : ROLES.user;
}
