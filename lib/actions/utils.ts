import { hasPermission } from "@/lib/auth"

export type ActionResponse<T = any> = {
  success: boolean
  data?: T
  error?: string
}

export async function withPermission<T>(
  permission: string,
  systemId: string | undefined,
  action: () => Promise<T>
): Promise<ActionResponse<T>> {
  try {
    const permitted = await hasPermission(permission, systemId)
    if (!permitted) {
      return { success: false, error: "Unauthorized: Missing required permission" }
    }
    const result = await action()
    return { success: true, data: result }
  } catch (error: any) {
    console.error(`Action error [${permission}]:`, error)
    return { success: false, error: error.message || "An unexpected error occurred" }
  }
}

export function createActionResponse<T>(success: boolean, data?: T, error?: string): ActionResponse<T> {
  return { success, data, error }
}
