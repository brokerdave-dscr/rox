/** Role model — mirrors the `member_role` enum in Postgres. */
export type Role = 'owner' | 'manager' | 'staff' | 'front_desk';

/** Roles ordered by privilege, highest first. */
export const ROLE_RANK: Record<Role, number> = {
  owner: 3,
  manager: 2,
  front_desk: 1,
  staff: 1,
};

/** True if `role` meets or exceeds every role in `allowed`. */
export function hasRole(role: Role | null | undefined, allowed: Role[]): boolean {
  if (!role) return false;
  return allowed.includes(role);
}

/** True if `role` is at or above the privilege of `minimum`. */
export function atLeast(role: Role | null | undefined, minimum: Role): boolean {
  if (!role) return false;
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}
