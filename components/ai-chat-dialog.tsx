"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Bot, User } from "lucide-react"

interface AiChatDialogProps {
  register: {
    id: string
    title: string
    // Add other register properties as needed for context
  }
  children?: React.ReactNode
}

export function AiChatDialog({ register, children }: AiChatDialogProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([])
  const [input, setInput] = useState("")

  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async () => {
    if (input.trim() === "" || isLoading) return
    const userMessage = { role: "user" as const, content: input }
    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
          registerId: register.id,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response.")
      }

      const data = await response.json()
      const aiMessage = { role: "ai" as const, content: data.response }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      const errorMessage = {
        role: "ai" as const,
        content: "Sorry, I'm having trouble connecting to the AI. Please try again later.",
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="icon" className="h-8 w-8">
            <Bot className="h-4 w-4" />
            <span className="sr-only">Ask AI</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Ask AI about {register.title}</DialogTitle>
        </DialogHeader>
        <div className="h-[400px] overflow-y-auto p-4 border rounded-md space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-2 ${message.role === "user" ? "justify-end" : ""}`}>
              {message.role === "ai" && <Bot className="h-5 w-5 flex-shrink-0" />}
              <div className={`p-2 rounded-lg ${message.role === "user" ? "bg-blue-100" : "bg-gray-100"}`}>
                {message.content}
              </div>
              {message.role === "user" && <User className="h-5 w-5 flex-shrink-0" />}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSendMessage()}
            placeholder="Ask a question..."
            disabled={isLoading}
          />
          <Button onClick={handleSendMessage} disabled={isLoading}>
            {isLoading ? "Sending..." : "Send"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
