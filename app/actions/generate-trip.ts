'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
// import { supabase } from '@/lib/supabase';
// import { revalidatePath } from 'next/cache';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

interface GenerateTripParams {
  dayId: string;
  userPrompt?: string;
}

export async function generateTrip({ dayId, userPrompt }: GenerateTripParams) {
  console.log('🤖 [generateTrip] Started for dayId:', dayId);

  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ [generateTrip] Missing GEMINI_API_KEY');
    return { success: false, error: 'Missing GEMINI_API_KEY' };
  }

  try {
    console.log('1️⃣ [generateTrip] Initializing Gemini...');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

    const context = userPrompt || 'Sugira 3 atividades únicas e "hidden gems" para uma tarde relaxante em Tóquio.';
    console.log('2️⃣ [generateTrip] User Context:', context);

    const prompt = `
      Você é um Curador de Viagens de alto nível para o "ZenTravel".
      Gere 3 sugestões de atividades distintas para uma viagem a Tóquio com base neste contexto: "${context}".
      
      Requisitos:
      - Título: Máx 40 caracteres, cativante mas elegante (em Português).
      - Descrição: Máx 15 palavras, evocativa e inspiradora (em Português).
      - Tipo: Deve ser "suggestion".
      - Metadados: tags detalhadas mas concisas (em Português ou Inglês se for termo técnico).
      
      A saída DEVE ser um array JSON de objetos com este esquema:
      [
        {
          "title": "String",
          "description": "String",
          "location_address": "String (Bairro, Cidade)",
          "ai_metadata": {
            "tags": ["String"],
            "weather_suitability": ["indoor" | "outdoor"]
          }
        }
      ]
    `;

    console.log('3️⃣ [generateTrip] Calling Gemini API...');
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    console.log('4️⃣ [generateTrip] Gemini Response received (preview):', responseText.slice(0, 100) + '...');
    
    // Parse JSON
    let suggestions;
    try {
      suggestions = JSON.parse(responseText);
    } catch {
      console.warn('⚠️ [generateTrip] Direct JSON parse failed, attempting cleanup...');
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      suggestions = JSON.parse(cleaned);
    }

    if (!Array.isArray(suggestions)) {
      throw new Error('AI response was not an array');
    }

    console.log(`5️⃣ [generateTrip] Parsed ${suggestions.length} suggestions.`);

    // Insert into Supabase
    const inserts = suggestions.map((item) => ({
      day_id: dayId,
      title: item.title,
      description: item.description,
      type: 'suggestion' as const,
      status: 'pending', // Handled by DB default
      start_time: null,
      end_time: null,
      location_lat: null,
      location_lng: null,
      location_address: item.location_address,
      ai_metadata: item.ai_metadata,
      
      // Slice 9 Defaults
      completed_at: null,
      rating: null,
      review_text: null,
      cost_actual: null,
      currency: null,
      photos_url: null,
      
      votes_count: 0,
    }));

    // Return for Curation (Human-in-the-Loop)
    // We do NOT insert here anymore. The UI will call 'saveActivities'.
    console.log('6️⃣ [generateTrip] Returning candidates to UI...');
    return { success: true, data: inserts };

  } catch (error) {
    console.error('❌ [generateTrip] FATAL ERROR:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error generating trip' 
    };
  }
}
