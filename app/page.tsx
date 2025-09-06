"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Send, Paperclip, Camera, Mic, Phone, Video, MoreVertical, ArrowLeft, Check, CheckCheck } from "lucide-react"
// Removed direct AI imports - now using API route

interface Message {
  id: string
  text: string
  sender: "user" | "agent"
  timestamp: Date
  status?: "sent" | "delivered" | "read"
}

interface ChecklistItem {
  id: string
  text: string
  completed: boolean
}

interface QuickAction {
  id: string
  label: string
  action: () => void
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
}

export default function WhatsAppHealthcareChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm @Karuna, your healthcare assistant. I'm here to help you with hospital admissions and medical queries. How can I assist you today?",
      sender: "agent",
      timestamp: new Date(Date.now() - 60000),
      status: "read",
    },
  ])
  const [inputText, setInputText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [conversationStage, setConversationStage] = useState<
    | "initial"
    | "hospitals_listed"
    | "hospital_selected"
    | "admission_processing"
    | "admission_complete"
    | "ambulance_offered"
    | "ambulance_booked"
    | "complete"
  >("initial")
  const [selectedHospital, setSelectedHospital] = useState("")
  const [checklist, setChecklist] = useState<ChecklistItem[]>([])
  const [quickActions, setQuickActions] = useState<QuickAction[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const addMessage = (text: string, sender: "user" | "agent", actions?: QuickAction[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date(),
      status: sender === "user" ? "sent" : "read",
    }
    setMessages((prev) => [...prev, newMessage])
    if (actions) {
      setQuickActions(actions)
    }
  }

  const handleQuickAction = (action: QuickAction) => {
    setQuickActions([])
    addMessage(action.label, "user")
    action.action()
  }

  const simulateTyping = async (duration = 2000) => {
    setIsTyping(true)
    await new Promise((resolve) => setTimeout(resolve, duration))
    setIsTyping(false)
  }

  const handleScriptedResponse = async (userMessage: string) => {
    await simulateTyping()

    const lowerMessage = userMessage.toLowerCase()

    // Check if user is tagging @Karuna and asking about hospitals
    if (
      lowerMessage.includes("@karuna") &&
      (lowerMessage.includes("hospital") ||
        lowerMessage.includes("admission") ||
        lowerMessage.includes("chest pain") ||
        lowerMessage.includes("heart") ||
        lowerMessage.includes("emergency") ||
        lowerMessage.includes("dizzy") ||
        lowerMessage.includes("pain") ||
        lowerMessage.includes("sick"))
    ) {
      setConversationStage("hospitals_listed")
      
      // Use scripted response with quick action buttons
      addMessage(
        `🚨 EMERGENCY RESPONSE - MUMBAI

I understand you need immediate medical attention. Here are the nearest hospitals:

🏥 Fortis Hospital Mulund - 2.3 km
🏥 Jupiter Hospital Thane - 4.1 km  
🏥 Hiranandani Hospital Vashi - 6.8 km

QUICK ACTION REQUIRED: Choose a hospital to initiate emergency admission.`,
        "agent",
        [
          {
            id: "fortis",
            label: "Fortis Hospital",
            action: () => {
              setSelectedHospital("Fortis Hospital Mulund")
              setConversationStage("hospital_selected")
              addMessage(
                `🚨 EMERGENCY ADMISSION INITIATED!

SELECTED: Fortis Hospital Mulund
PATIENT: Rajesh Kumar
STATUS: Processing admission...

I'm contacting the hospital admission team now. Please stay calm - help is on the way!`,
                "agent"
              )
              
              // Automatically progress to admission processing after 2 seconds
              setTimeout(async () => {
                await simulateTyping(2000)
                setConversationStage("admission_processing")
                addMessage(
                  `Excellent! I'm now contacting the hospital admission agent and processing your admission to Fortis Hospital Mulund. Please wait a moment...`,
                  "agent"
                )
                
                // Simulate processing time and show checklist
                setTimeout(async () => {
                  await simulateTyping(3000)
                  const checklistItems: ChecklistItem[] = [
                    { id: "1", text: "Patient information verified", completed: true },
                    { id: "2", text: "Insurance details confirmed", completed: true },
                    { id: "3", text: "Bed reserved in Cardiac ICU", completed: true },
                    { id: "4", text: "Admission form submitted", completed: true },
                    { id: "5", text: "Doctor notification sent", completed: true },
                  ]
                  setChecklist(checklistItems)
                  setConversationStage("admission_complete")
                  addMessage(
                    `✅ ADMISSION CONFIRMED - RAJESH KUMAR

HOSPITAL: Fortis Hospital Mulund
BED: Cardiac ICU - Room 304
DOCTOR: Dr. Sharma (Cardiologist)
ETA: Within 1 hour

STATUS: All hospital services are ready for your arrival!`,
                    "agent",
                    [
                      {
                        id: "ambulance",
                        label: "🚑 Book Ambulance Now",
                        action: () => {
                          setConversationStage("ambulance_offered")
                          addMessage(
                            `🚑 AMBULANCE BOOKING INITIATED!

PATIENT: Rajesh Kumar
FROM: Anant Apartment, Jatin Mandir Marg, Mulund
TO: Fortis Hospital Mulund
ETA: 15-20 minutes

STATUS: Ambulance dispatched! Medical team will be ready upon arrival.`,
                            "agent"
                          )
                        },
                        variant: "default"
                      },
                      {
                        id: "self-transport",
                        label: "🚗 Self Transport",
                        action: () => {
                          setConversationStage("complete")
                          addMessage(
                            `🚗 SELF TRANSPORT CONFIRMED!

PATIENT: Rajesh Kumar
DESTINATION: Fortis Hospital Mulund
INSTRUCTIONS: Drive safely to the emergency entrance. Medical team is ready.

STATUS: All set! Drive carefully and get well soon! 🙏`,
                            "agent"
                          )
                        },
                        variant: "outline"
                      }
                    ]
                  )
                }, 3000)
              }, 2000)
            },
            variant: "default"
          },
          {
            id: "jupiter",
            label: "Jupiter Hospital",
            action: () => {
              setSelectedHospital("Jupiter Hospital Thane")
              setConversationStage("hospital_selected")
              addMessage(
                `🚨 EMERGENCY ADMISSION INITIATED!

SELECTED: Jupiter Hospital Thane
PATIENT: Rajesh Kumar
STATUS: Processing admission...

I'm contacting the hospital admission team now. Please stay calm - help is on the way!`,
                "agent"
              )
              
              // Automatically progress to admission processing after 2 seconds
              setTimeout(async () => {
                await simulateTyping(2000)
                setConversationStage("admission_processing")
                addMessage(
                  `Excellent! I'm now contacting the hospital admission agent and processing your admission to Jupiter Hospital Thane. Please wait a moment...`,
                  "agent"
                )
                
                // Simulate processing time and show checklist
                setTimeout(async () => {
                  await simulateTyping(3000)
                  const checklistItems: ChecklistItem[] = [
                    { id: "1", text: "Patient information verified", completed: true },
                    { id: "2", text: "Insurance details confirmed", completed: true },
                    { id: "3", text: "Bed reserved in Cardiac ICU", completed: true },
                    { id: "4", text: "Admission form submitted", completed: true },
                    { id: "5", text: "Doctor notification sent", completed: true },
                  ]
                  setChecklist(checklistItems)
                  setConversationStage("admission_complete")
                  addMessage(
                    `✅ ADMISSION CONFIRMED - RAJESH KUMAR

HOSPITAL: Jupiter Hospital Thane
BED: Cardiac ICU - Room 304
DOCTOR: Dr. Sharma (Cardiologist)
ETA: Within 1 hour

STATUS: All hospital services are ready for your arrival!`,
                    "agent",
                    [
                      {
                        id: "ambulance",
                        label: "🚑 Book Ambulance Now",
                        action: () => {
                          setConversationStage("ambulance_offered")
                          addMessage(
                            `🚑 AMBULANCE BOOKING INITIATED!

PATIENT: Rajesh Kumar
FROM: Anant Apartment, Jatin Mandir Marg, Mulund
TO: Jupiter Hospital Thane
ETA: 15-20 minutes

STATUS: Ambulance dispatched! Medical team will be ready upon arrival.`,
                            "agent"
                          )
                        },
                        variant: "default"
                      },
                      {
                        id: "self-transport",
                        label: "🚗 Self Transport",
                        action: () => {
                          setConversationStage("complete")
                          addMessage(
                            `🚗 SELF TRANSPORT CONFIRMED!

PATIENT: Rajesh Kumar
DESTINATION: Jupiter Hospital Thane
INSTRUCTIONS: Drive safely to the emergency entrance. Medical team is ready.

STATUS: All set! Drive carefully and get well soon! 🙏`,
                            "agent"
                          )
                        },
                        variant: "outline"
                      }
                    ]
                  )
                }, 3000)
              }, 2000)
            },
            variant: "default"
          },
          {
            id: "hiranandani",
            label: "Hiranandani Hospital",
            action: () => {
              setSelectedHospital("Hiranandani Hospital Vashi")
              setConversationStage("hospital_selected")
              addMessage(
                `🚨 EMERGENCY ADMISSION INITIATED!

SELECTED: Hiranandani Hospital Vashi
PATIENT: Rajesh Kumar
STATUS: Processing admission...

I'm contacting the hospital admission team now. Please stay calm - help is on the way!`,
                "agent"
              )
              
              // Automatically progress to admission processing after 2 seconds
              setTimeout(async () => {
                await simulateTyping(2000)
                setConversationStage("admission_processing")
                addMessage(
                  `Excellent! I'm now contacting the hospital admission agent and processing your admission to Hiranandani Hospital Vashi. Please wait a moment...`,
                  "agent"
                )
                
                // Simulate processing time and show checklist
                setTimeout(async () => {
                  await simulateTyping(3000)
                  const checklistItems: ChecklistItem[] = [
                    { id: "1", text: "Patient information verified", completed: true },
                    { id: "2", text: "Insurance details confirmed", completed: true },
                    { id: "3", text: "Bed reserved in Cardiac ICU", completed: true },
                    { id: "4", text: "Admission form submitted", completed: true },
                    { id: "5", text: "Doctor notification sent", completed: true },
                  ]
                  setChecklist(checklistItems)
                  setConversationStage("admission_complete")
                  addMessage(
                    `✅ ADMISSION CONFIRMED - RAJESH KUMAR

HOSPITAL: Hiranandani Hospital Vashi
BED: Cardiac ICU - Room 304
DOCTOR: Dr. Sharma (Cardiologist)
ETA: Within 1 hour

STATUS: All hospital services are ready for your arrival!`,
                    "agent",
                    [
                      {
                        id: "ambulance",
                        label: "🚑 Book Ambulance Now",
                        action: () => {
                          setConversationStage("ambulance_offered")
                          addMessage(
                            `🚑 AMBULANCE BOOKING INITIATED!

PATIENT: Rajesh Kumar
FROM: Anant Apartment, Jatin Mandir Marg, Mulund
TO: Hiranandani Hospital Vashi
ETA: 15-20 minutes

STATUS: Ambulance dispatched! Medical team will be ready upon arrival.`,
                            "agent"
                          )
                        },
                        variant: "default"
                      },
                      {
                        id: "self-transport",
                        label: "🚗 Self Transport",
                        action: () => {
                          setConversationStage("complete")
                          addMessage(
                            `🚗 SELF TRANSPORT CONFIRMED!

PATIENT: Rajesh Kumar
DESTINATION: Hiranandani Hospital Vashi
INSTRUCTIONS: Drive safely to the emergency entrance. Medical team is ready.

STATUS: All set! Drive carefully and get well soon! 🙏`,
                            "agent"
                          )
                        },
                        variant: "outline"
                      }
                    ]
                  )
                }, 3000)
              }, 2000)
            },
            variant: "default"
          }
        ]
      )
      return
    }

    // Insurance coverage question - works for any message containing insurance keywords
    if (
      lowerMessage.includes("insurance") ||
      lowerMessage.includes("covered") ||
      lowerMessage.includes("policy") ||
      lowerMessage.includes("will it be covered")
    ) {
      addMessage(
        `✅ INSURANCE COVERAGE CONFIRMED

POLICY: TATA AIG Medicare Select
COVERAGE: Hospitalization + Ambulance charges
STATUS: Approved

Take care and wishing you a smooth recovery! 🙏`,
        "agent"
      )
      return
    }

    // Hospital selection (for typed responses)
    if (
      conversationStage === "hospitals_listed" &&
      (lowerMessage.includes("fortis") || lowerMessage.includes("jupiter") || lowerMessage.includes("hiranandani"))
    ) {
      let hospital = ""
      if (lowerMessage.includes("fortis")) hospital = "Fortis Hospital Mulund"
      else if (lowerMessage.includes("jupiter")) hospital = "Jupiter Hospital Thane"
      else if (lowerMessage.includes("hiranandani")) hospital = "Hiranandani Hospital Vashi"

      setSelectedHospital(hospital)
      setConversationStage("hospital_selected")
      
      addMessage(
        `🚨 EMERGENCY ADMISSION INITIATED!

SELECTED: ${hospital}
PATIENT: Rajesh Kumar
STATUS: Processing admission...

I'm contacting the hospital admission team now. Please stay calm - help is on the way!`,
        "agent"
      )
      
      // Automatically progress to admission processing after 2 seconds
      setTimeout(async () => {
        await simulateTyping(2000)
        setConversationStage("admission_processing")
        addMessage(
          `Excellent! I'm now contacting the hospital admission agent and processing your admission to ${hospital}. Please wait a moment...`,
          "agent"
        )
        
        // Simulate processing time and show checklist
        setTimeout(async () => {
          await simulateTyping(3000)
          const checklistItems: ChecklistItem[] = [
            { id: "1", text: "Patient information verified", completed: true },
            { id: "2", text: "Insurance details confirmed", completed: true },
            { id: "3", text: "Bed reserved in Cardiac ICU", completed: true },
            { id: "4", text: "Admission form submitted", completed: true },
            { id: "5", text: "Doctor notification sent", completed: true },
          ]
          setChecklist(checklistItems)
          setConversationStage("admission_complete")
          addMessage(
            `✅ ADMISSION CONFIRMED - RAJESH KUMAR

HOSPITAL: ${hospital}
BED: Cardiac ICU - Room 304
DOCTOR: Dr. Sharma (Cardiologist)
ETA: Within 1 hour

STATUS: All hospital services are ready for your arrival!`,
            "agent",
            [
              {
                id: "ambulance",
                label: "🚑 Book Ambulance Now",
                action: () => {
                  setConversationStage("ambulance_offered")
                  addMessage(
                    `🚑 AMBULANCE BOOKING INITIATED!

PATIENT: Rajesh Kumar
FROM: Anant Apartment, Jatin Mandir Marg, Mulund
TO: ${hospital}
ETA: 15-20 minutes

STATUS: Ambulance dispatched! Medical team will be ready upon arrival.`,
                    "agent"
                  )
                },
                variant: "default"
              },
              {
                id: "self-transport",
                label: "🚗 Self Transport",
                action: () => {
                  setConversationStage("complete")
                  addMessage(
                    `🚗 SELF TRANSPORT CONFIRMED!

PATIENT: Rajesh Kumar
DESTINATION: ${hospital}
INSTRUCTIONS: Drive safely to the emergency entrance. Medical team is ready.

STATUS: All set! Drive carefully and get well soon! 🙏`,
                    "agent"
                  )
                },
                variant: "outline"
              }
            ]
          )
        }, 3000)
      }, 2000)
      return
    }

    // Ambulance offer
    if (
      conversationStage === "admission_complete" &&
      (lowerMessage.includes("yes") || lowerMessage.includes("ambulance") || lowerMessage.includes("transport"))
    ) {
      setConversationStage("ambulance_offered")
      addMessage(`Perfect! I'm booking an ambulance for you right away...`, "agent")

      setTimeout(async () => {
        await simulateTyping(2000)
        setConversationStage("ambulance_booked")
        addMessage(
          `🚑 **Ambulance Booked Successfully!**

**Ambulance Details:**
• Vehicle: Advanced Life Support Ambulance
• ETA: 8-12 minutes
• Driver: Rajesh Kumar (+91 98765 43210)
• Paramedic: Nurse Priya on board
• Route: Direct to ${selectedHospital}

**What to expect:**
• The ambulance will arrive at your location shortly
• Paramedic will assess your condition
• Direct transport to Cardiac ICU
• Hospital team will be ready upon arrival

You're all set! The ambulance is on its way. Stay calm and prepare any medications you're currently taking. Is there anything else I can help you with?`,
          "agent",
        )
      }, 1500)
      return
    }

    // Final confirmation
    if (conversationStage === "ambulance_booked") {
      setConversationStage("complete")
      addMessage(
        `You're welcome! Everything is arranged for your care. The medical team at ${selectedHospital} is prepared for your arrival. Take care and get well soon! 🙏

If you need any further assistance, just tag @Karuna and I'll be here to help.`,
        "agent",
      )
      return
    }

    // Fallback to AI for unscripted conversations
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userMessage }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      addMessage(data.text, "agent")
    } catch (error) {
      console.error("API Error:", error)
      addMessage(
        "I apologize, but I'm having trouble processing your request right now. Please try again or contact our support team for immediate assistance.",
        "agent",
      )
    }
  }

  const handleSendMessage = async () => {
    if (!inputText.trim()) return

    const userMessage = inputText.trim()
    addMessage(userMessage, "user")
    setInputText("")

    // Handle scripted conversation flow
    await handleScriptedResponse(userMessage)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 bg-primary text-primary-foreground shadow-sm">
        <ArrowLeft className="w-6 h-6" />
        <Avatar className="w-10 h-10">
          <AvatarImage src="/healthcare-ai-agent-avatar.jpg" />
          <AvatarFallback className="bg-primary-foreground text-primary font-semibold">K</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-lg">@Karuna</h1>
            <Badge variant="secondary" className="text-xs bg-accent text-accent-foreground">
              Healthcare AI
            </Badge>
          </div>
          <p className="text-sm opacity-90">{isTyping ? "typing..." : "Online • Healthcare Assistant"}</p>
        </div>
        <div className="flex gap-2">
          <Video className="w-6 h-6" />
          <Phone className="w-6 h-6" />
          <MoreVertical className="w-6 h-6" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.sender === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-card text-card-foreground rounded-bl-sm shadow-sm"
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</div>
              <div
                className={`flex items-center gap-1 mt-1 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <span className="text-xs opacity-70">{formatTime(message.timestamp)}</span>
                {message.sender === "user" && (
                  <div className="text-primary-foreground/70">
                    {message.status === "sent" && <Check className="w-3 h-3" />}
                    {message.status === "delivered" && <CheckCheck className="w-3 h-3" />}
                    {message.status === "read" && <CheckCheck className="w-3 h-3 text-accent" />}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Quick Action Buttons */}
        {quickActions.length > 0 && (
          <div className="flex flex-wrap gap-2 p-2">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                onClick={() => handleQuickAction(action)}
                variant={action.variant || "default"}
                size="sm"
                className="text-xs"
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}

        {isTyping && (
          <div className="flex justify-start">
            <Card className="bg-card text-card-foreground rounded-bl-sm shadow-sm px-4 py-3">
              <div className="flex items-center gap-1">
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <div
                    className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <div
                    className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </Card>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-background border-t border-border">
        <div className="flex items-end gap-2">
          <div className="flex-1 flex items-center gap-2 bg-input rounded-full px-4 py-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
            />
            <Paperclip className="w-5 h-5 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
            <Camera className="w-5 h-5 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
          </div>
          {inputText.trim() ? (
            <Button
              onClick={handleSendMessage}
              size="icon"
              className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Send className="w-5 h-5" />
            </Button>
          ) : (
            <Button size="icon" variant="ghost" className="rounded-full text-muted-foreground hover:text-foreground">
              <Mic className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
