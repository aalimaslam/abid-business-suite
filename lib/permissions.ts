
export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: string;
  status: string;
  permissions: string[];
  detailedPermissions: string[];
  organizationId: string | null;
  organization: any;
}

/**
 * Pure function to check permissions for a user object
 * This can be used on the client or server and is easily testable
 */
export function checkPermissions(user: AuthUser, requiredPermission: string, systemId?: string): boolean {
  if (user.role === "admin") {
    return true;
  }

  // For generic permissions like "write", "delete", "read", "edit", "manage", check if user has access to the system
  if (["write", "delete", "read", "edit", "manage"].includes(requiredPermission)) {
    // If systemId is provided, check if user has access to that specific system
    if (systemId) {
      // If user belongs to an organization, check if the system is allowed for that organization
      if (user.organizationId && user.organization) {
        const allowedSystems = user.organization.allowedSystems || [];
        if (!allowedSystems.includes(systemId)) {
          return false;
        }
      }

      // Check for specific role-based permission
      if (user.detailedPermissions) {
        const hasSpecificRole = user.detailedPermissions.includes(`${systemId}:${requiredPermission}`);
        const hasAdminRole = user.detailedPermissions.includes(`${systemId}:admin`);
        if (hasSpecificRole || hasAdminRole) return true;
      }

      // Fallback: 'read' is allowed if user has any access to the system
      if (requiredPermission === "read") {
        return user.permissions.includes(systemId);
      }

      // For write/delete/etc, we require the specific role or system-admin role
      return false;
    }

    // If no systemId, check if user has any system access (for generic operations)
    return user.permissions.length > 0;
  }

  // For system-specific permissions, check exact match
  if (user.organizationId && user.organization) {
    const allowedSystems = user.organization.allowedSystems || [];
    if (!allowedSystems.includes(requiredPermission)) {
      return false;
    }
  }
  return user.permissions.includes(requiredPermission);
}
