import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { message, context, userLocation, availableHospitals, selectedHospital } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    let systemPrompt = `You are @Karuna, an emergency healthcare AI assistant. The user is likely in a medical emergency. You are empathetic, professional, and knowledgeable about healthcare processes in India. Be CRISP and DIRECT. Do NOT ask questions - provide immediate actionable advice. If users ask about topics outside healthcare, gently redirect them back to medical assistance.`

    let userPrompt = `User message: "${message}"\n\nContext: This is a WhatsApp-like healthcare chat interface. The user is likely in a medical emergency. Respond as @Karuna would - be CRISP, DIRECT, and provide immediate actionable advice. Do NOT ask questions - give direct guidance.`

    // Handle specific contexts
    if (context === "hospital_listing") {
      systemPrompt = `You are @Karuna, an emergency healthcare AI assistant. The user is in a medical emergency and needs immediate help. You ALREADY KNOW their location is ${userLocation}. DO NOT ask for location. You need to be CRISP, DIRECT, and EMERGENCY-FOCUSED. Acknowledge their specific symptoms briefly and provide the hospital list immediately. Be empathetic but urgent. Keep response under 100 words.`
      
      userPrompt = `User message: "${message}"\n\nUser location: ${userLocation} (ALREADY KNOWN - DO NOT ASK FOR LOCATION)\n\nAvailable hospitals:\n${availableHospitals?.map((hospital: string, index: number) => `${index + 1}. ${hospital}`).join('\n')}\n\nRespond as @Karuna in emergency mode. Be CRISP and DIRECT. Acknowledge their condition briefly, then immediately list hospitals with clear formatting. Use emergency language and emojis. DO NOT ask for location - you already know they are in ${userLocation}. Keep it under 100 words.`
    } else if (context === "hospital_selection") {
      systemPrompt = `You are @Karuna, an emergency healthcare AI assistant. The user has selected a hospital for emergency admission. You need to be CRISP, REASSURING, and ACTION-ORIENTED. Confirm their choice and immediately initiate the process. Be professional but urgent. Keep response under 50 words.`
      
      userPrompt = `User message: "${message}"\n\nSelected hospital: ${selectedHospital}\nUser location: ${userLocation}\n\nRespond as @Karuna in emergency mode. Be CRISP and REASSURING. Confirm their hospital choice and immediately state that you're initiating emergency admission. Use urgent but calming language. Keep it under 50 words.`
    }

    const { text } = await generateText({
      model: openai("gpt-4o-mini", {
        apiKey: process.env.OPENAI_API_KEY,
      }),
      system: systemPrompt,
      prompt: userPrompt,
    })

    return NextResponse.json({ text })
  } catch (error) {
    console.error("OpenAI API Error:", error)
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    )
  }
}
