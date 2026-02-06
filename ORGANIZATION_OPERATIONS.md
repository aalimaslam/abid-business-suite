# Organization Operations and Permissions

This document outlines the verified operations and permission structure for organizations in the Business Smart Suite.

## 1. Organization Management
Organizations are managed by system administrators.
- **Creation**: Organizations can be created with a unique name and slug.
- **Module Access Control**: Each organization can be restricted to a specific set of modules (`allowedSystems`).
- **Portal Link**: Each organization has a dedicated login portal at `/login/[slug]`.

## 2. Authentication & Login
- **Organization Portals**: Users can login via their organization's dedicated portal.
- **Global Authentication**: Authentication is handled globally, but user association with an organization is verified upon login and enforced on all protected routes.
- **Isolation**: Users are linked to exactly one organization (or none for system admins).

## 3. Permission System
The system uses a multi-layered permission enforcement:

### Layer 1: Organization Level
- Even if a user has a permission for a specific system (e.g., "manuals"), they **cannot** access it if their organization does not have "manuals" in its `allowedSystems` list.
- This ensures multi-tenancy isolation and module-based subscription models.

### Layer 2: User Level (System Access)
- Users must be granted access to specific systems (e.g., "policies", "procedures").
- Access is checked using the `hasPermission` function.

### Layer 3: Role-based Access (Action Level)
- Within a system, users can have specific roles such as:
    - `write`: Ability to create and edit content.
    - `delete`: Ability to delete content.
    - `read`: View-only access (default).
- **Recent Fix**: The system has been updated to correctly differentiate between these roles (e.g., a user with only "write" access cannot perform "delete" actions).

## 4. Organization Admin Operations
Users with administrative roles within an organization can:
- **View Dashboard**: Access the organization admin dashboard at `/organizations/[id]/admin`.
- **User Management**: View all users belonging to the organization.
- **Invitations**: View pending invitations for new users to join the organization.
- **System Monitoring**: View which modules are currently allowed for their organization.

## 5. Multi-tenancy Verification
The multi-tenancy model has been verified using a mock database environment, confirming:
- **Data Isolation**: Each user is explicitly linked to an `organizationId`.
- **Permission Intersection**: Access is only granted if BOTH the organization allows the module AND the user has the specific permission for it.
- **Granular Roles**: Differentiating between `read`, `write`, and `delete` operations within a module is strictly enforced.

## 6. Module-Specific Operations
Depending on the `allowedSystems`, an organization can perform operations in the following verified modules:
- Policies
- Procedures
- Forms
- Certificates
- Registers
- Business Continuity
- Management Reviews
- Job Descriptions
- Work Instructions
- Risk Assessments
- COSHH
- Technical File
- Audit Schedule
- Training
- Improvement Register
- Interested Parties
- Organisational Context
- Objectives
- Maintenance
- Legal Register
- IMS Aspects Impacts
- Suppliers
- Energy Consumption
