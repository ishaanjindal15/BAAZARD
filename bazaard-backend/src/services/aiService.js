const { GoogleGenAI } = require('@google/genai')

const ai = new GoogleGenAI({ apiKey: process.env.AI_API_KEY })

async function generateProductListing(imageUrl) {
  const imageResponse = await fetch(imageUrl)
  const imageBuffer = await imageResponse.arrayBuffer()
  const base64Image = Buffer.from(imageBuffer).toString('base64')

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: [
      {
        role: 'user',
        parts: [
          { text: 'Look at this product photo. Return ONLY valid JSON with these exact keys: name the actual name nothing else , category keep it simple, description with only relavant information that will help user decide wheter to buy the product or not as that this is product has to be listed on an authentic ecommerce website,dimensions of product simply in centimeters. No extra text, just the JSON object.' },
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        ],
      },
    ],
  })

  const rawText = response.text
  const cleaned = rawText.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)

  return parsed
}

module.exports = { generateProductListing }