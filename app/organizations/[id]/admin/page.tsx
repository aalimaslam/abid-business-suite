import prisma from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { canWrite } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Props {
  params: { id: string }
}

export default async function OrgAdminPage({ params }: Props) {
  const { id } = params
  const allowed = await canWrite(id)
  if (!allowed) redirect("/login")

  const org = await prisma.organization.findUnique({
    where: { id },
    include: {
      users: true,
      invites: {
        where: { status: 'PENDING' }
      }
    }
  })
  if (!org) notFound()

  const settings = (org.settings as any) || {}

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">{org.name} — Admin</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Organization Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-medium">Slug:</span> {org.slug}
            </div>
            <div>
              <span className="font-medium">Created:</span> {org.createdAt.toLocaleDateString()}
            </div>
            <div>
              <span className="font-medium">Allowed Modules:</span>
              <div className="flex flex-wrap gap-1 mt-2">
                {org.allowedSystems.map(s => (
                  <Badge key={s} variant="secondary">{s}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portal Settings</CardTitle>
          </CardHeader>
          <CardContent>
             <pre className="bg-muted p-4 rounded text-xs overflow-auto h-40">
               {JSON.stringify(settings, null, 2)}
             </pre>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {org.users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {user.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {org.users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {org.invites.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Expires At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {org.invites.map((invite) => (
                  <TableRow key={invite.id}>
                    <TableCell>{invite.name}</TableCell>
                    <TableCell>{invite.email}</TableCell>
                    <TableCell>{invite.expiresAt.toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
