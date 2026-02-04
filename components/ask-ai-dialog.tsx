"use client"

import { useState } from "react"
import { Bot, Send, Loader2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface AskAIDialogProps {
  documentTitle: string
  documentContent?: string | null
  trigger?: React.ReactNode
}

export function AskAIDialog({ documentTitle, documentContent, trigger }: AskAIDialogProps) {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleAsk = async () => {
    if (!question.trim()) return
    if (!documentContent) {
        setError("This document has no readable text content to analyze.")
        return
    }

    setIsLoading(true)
    setError("")
    setAnswer("")

    try {
      const response = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          context: documentContent,
        }),
      })

      if (!response.ok) throw new Error("Failed to get answer")
      
      const data = await response.json()
      setAnswer(data.answer)
    } catch (err) {
      console.error(err)
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Bot className="h-4 w-4" />
            Ask AI
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-purple-600" />
            Ask about "{documentTitle}"
          </DialogTitle>
          <DialogDescription>
            Ask specific questions based on the content of this document.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="relative">
            <Textarea
              placeholder="e.g., What are the safety requirements mentioned?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="resize-none min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleAsk()
                }
              }}
            />
            {isLoading && (
                <div className="absolute right-3 bottom-3">
                    <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                </div>
            )}
          </div>

          {(answer || error) && (
            <ScrollArea className="h-[200px] w-full rounded-md border p-4 bg-slate-50">
              {error ? (
                <p className="text-sm text-red-500">{error}</p>
              ) : (
                <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1">AI Answer</span>
                    <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">{answer}</p>
                </div>
              )}
            </ScrollArea>
          )}
          
          {!documentContent && (
             <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 flex items-start gap-2">
                <FileText className="h-4 w-4 shrink-0 mt-0.5" />
                <p>This document appears to have no extracted text content for the AI to read.</p>
             </div>
          )}
        </div>

        <DialogFooter>
          <Button 
            onClick={handleAsk} 
            disabled={isLoading || !question.trim() || !documentContent}
            className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700"
          >
            {isLoading ? "Thinking..." : "Get Answer"}
            {!isLoading && <Send className="ml-2 h-4 w-4" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
