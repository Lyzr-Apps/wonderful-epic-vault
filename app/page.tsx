'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Send, MessageCircle, X, Minimize2, AlertCircle } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: string
  sources?: string[]
}

interface AgentResponse {
  response: string
  status: 'success' | 'error'
  confidence: number
  escalation_offered: boolean
  escalation_reason: string | null
  sources_used: string[]
  metadata: {
    processing_time: string
    knowledge_base_searched: boolean
    timestamp: string
  }
}

export default function HomePage() {
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'agent',
      content: 'Hi! I\'m your AI customer support assistant. How can I help you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showEscalationDialog, setShowEscalationDialog] = useState(false)
  const [lastAgentResponse, setLastAgentResponse] = useState<AgentResponse | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: '692456267c7d73f7cbe835a4',
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        const parsedResponse = typeof data.response === 'string'
          ? tryParseJSON(data.response)
          : data.response

        setLastAgentResponse(parsedResponse as AgentResponse)

        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          content: parsedResponse.response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: parsedResponse.sources_used,
        }

        setMessages(prev => [...prev, agentMessage])

        if (parsedResponse.escalation_offered) {
          setTimeout(() => setShowEscalationDialog(true), 500)
        }
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const tryParseJSON = (str: string): AgentResponse | { response: string } => {
    try {
      return JSON.parse(str)
    } catch {
      return { response: str }
    }
  }

  const handleEscalation = () => {
    const escalationMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'agent',
      content: 'Thank you for choosing to connect with our team. A support agent will respond to you shortly. Your chat history has been saved and shared with them.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages(prev => [...prev, escalationMessage])
    setShowEscalationDialog(false)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Demo Website Content */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Welcome to Our Support Center
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Need help? Our AI customer support agent is available 24/7
          </p>
        </div>

        {/* Sample Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900">Getting Started</CardTitle>
            </CardHeader>
            <CardContent className="text-gray-600">
              <p>Learn how to set up your account and get started with our platform in minutes.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900">Pricing Plans</CardTitle>
            </CardHeader>
            <CardContent className="text-gray-600">
              <p>Explore our flexible pricing options and find the perfect plan for your needs.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900">Account Management</CardTitle>
            </CardHeader>
            <CardContent className="text-gray-600">
              <p>Manage your profile, password, billing, and subscription settings.</p>
            </CardContent>
          </Card>
        </div>

        {/* FAQs Section */}
        <div className="bg-gray-50 rounded-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900">How do I reset my password?</h3>
              <p className="text-gray-600 mt-2">Click on the "Forgot Password" link on the login page and follow the instructions sent to your email.</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900">What's included in the Pro plan?</h3>
              <p className="text-gray-600 mt-2">The Pro plan includes unlimited users, advanced analytics, priority support, and API access.</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900">Can I upgrade my plan anytime?</h3>
              <p className="text-gray-600 mt-2">Yes, you can upgrade or downgrade your plan at any time. Changes take effect on your next billing cycle.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Widget Button - Fixed Bottom Right */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-all hover:scale-110 flex items-center justify-center animate-pulse"
          aria-label="Open chat"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Interface */}
      {chatOpen && (
        <div className="fixed bottom-8 right-8 w-96 h-screen sm:h-[600px] bg-white rounded-lg shadow-2xl flex flex-col border border-gray-200 z-50">
          {/* Header */}
          <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Customer Support</h3>
              <p className="text-xs text-blue-100">Powered by AI</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setChatOpen(false)}
                className="p-1 hover:bg-blue-700 rounded transition-colors"
                aria-label="Minimize chat"
              >
                <Minimize2 size={18} />
              </button>
              <button
                onClick={() => {
                  setChatOpen(false)
                  setMessages([{
                    id: '1',
                    type: 'agent',
                    content: 'Hi! I\'m your AI customer support assistant. How can I help you today?',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  }])
                  setInputValue('')
                }}
                className="p-1 hover:bg-blue-700 rounded transition-colors"
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-3 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-gray-200 text-gray-900 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.type === 'user'
                      ? 'text-blue-100'
                      : 'text-gray-500'
                  }`}>
                    {message.timestamp}
                  </p>
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-300 text-xs">
                      <p className="font-semibold mb-1 text-gray-700">Sources:</p>
                      <ul className="space-y-1">
                        {message.sources.map((source, idx) => (
                          <li key={idx} className="text-gray-600">
                            • {source}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-200 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="flex-1 text-gray-900 placeholder-gray-400"
              />
              <Button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white p-2 w-10 h-10"
              >
                <Send size={18} />
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Escalation Dialog */}
      <Dialog open={showEscalationDialog} onOpenChange={setShowEscalationDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Need More Help?</DialogTitle>
            <DialogDescription className="text-gray-600">
              Your chat history will be shared with a support agent who will respond shortly.
            </DialogDescription>
          </DialogHeader>

          {lastAgentResponse?.escalation_reason && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
              <p className="text-sm text-amber-900">
                {lastAgentResponse.escalation_reason}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowEscalationDialog(false)}
              className="flex-1 text-gray-900"
            >
              Continue with AI
            </Button>
            <Button
              onClick={handleEscalation}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Talk to Human Agent
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
