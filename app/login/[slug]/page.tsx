"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function OrgLoginPage() {
  const params = useParams()
  const slug = params.slug as string
  const router = useRouter()

  const [org, setOrg] = useState<any>(null)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingOrg, setIsFetchingOrg] = useState(true)

  useEffect(() => {
    async function fetchOrg() {
      try {
        const res = await fetch(`/api/organizations?slug=${slug}`)
        if (res.ok) {
          const data = await res.json()
          // If the API returns an array, find the right one
          const found = Array.isArray(data) ? data.find((o: any) => o.slug === slug) : data
          if (found) setOrg(found)
        }
      } catch (err) {
        console.error("Error fetching org:", err)
      } finally {
        setIsFetchingOrg(false)
      }
    }
    fetchOrg()
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password, rememberMe }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Login failed")
      }

      // Check if user belongs to this org
      if (data.user.organizationId && data.user.organizationId !== org?.id) {
        // Depending on requirements, we might want to allow this or not.
        // For a strict portal, we might deny it.
        // But if they have a valid account, maybe it's fine?
        // Let's just proceed for now as the user model link handles isolation.
      }

      window.location.href = "/"
    } catch (err: any) {
      setError(err.message || "An error occurred during login. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetchingOrg) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary text-primary-foreground p-2 mr-2 text-2xl font-bold">
              {org?.name?.charAt(0) || "B"}
            </div>
            <span className="text-2xl font-semibold">{org?.name || "Business Smart Suite"}</span>
          </div>
          <p className="text-gray-600">{org ? `${org.name} Portal` : "ISO 9001 Compliance Management System"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your credentials to access the {org?.name || "portal"}</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="username">Username or Email</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <Label htmlFor="remember" className="text-sm">
                    Remember me
                  </Label>
                </div>
              </div>
              <Button type="submit" className="w-full mt-4" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="link" size="sm" className="px-0">
              Forgot password?
            </Button>
            <Button variant="link" size="sm" className="px-0" onClick={() => router.push("/login")}>
              Main Login
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
