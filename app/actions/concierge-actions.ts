'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '@/lib/supabase';
// import { getPendingWishes, updateWishStatus } from './wish-actions'; 
import { ActivityInsert } from '@/types/database';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

interface PlanParams {
  tripId: string;
  fatigueLevel: number;
  wakeUpTime: number;
  weather: string;
}

export async function planNextDay({ tripId, fatigueLevel, wakeUpTime, weather, surpriseMe = false }: PlanParams & { surpriseMe?: boolean }) {
  if (!process.env.GEMINI_API_KEY) return { error: 'Chave de API ausente' };

  try {
    // 1. Get Pending Wishes (skip if Surprise Me)
    let wishList = 'None';
    
    if (!surpriseMe) {
        const { data: wishes } = await supabase
        .from('wishes')
        .select('*')
        .eq('trip_id', tripId)
        .eq('status', 'pending');
        
        const wishRows = wishes as unknown as import('@/types/database').WishRow[];
        wishList = wishRows?.map(w => `- ${w.content} (${w.priority}) [${w.type}]`).join('\n') || 'None';
    }

    // 2. Build Prompt
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Atue como um "Night Concierge" especialista em viagens.
      Planeje um itinerário de 3 atividades para AMANHÃ começando às ${wakeUpTime}:00.
      
      CONTEXTO:
      - Localização: Tóquio (assuma a localização atual da viagem)
      - Nível de Cansaço: ${fatigueLevel}% (0=Exausto, 100=Novo).
      - Clima: ${weather}.
      - Desejos do Usuário:
      ${wishList}
      - Modo: ${surpriseMe ? 'SURPREENDA-ME (Ignore desejos, encontre joias escondidas)' : 'Padrão'}

      REGRAS:
      1. Se Cansaço < 30, ignore desejos de alta energia (caminhada, trilha). Sugira lugares relaxantes (cafés, onsens, filmes).
      2. Se o Clima for 'rainy' (chuvoso), prefira lugares fechados.
      3. CRÍTICO: Traduza desejos genéricos para locais ESPECÍFICOS e bem avaliados em Tóquio.
         - Exemplo: "Café" -> "Fuglen Tokyo" ou "Koffee Mameya".
         - Exemplo: "Parque" -> "Shinjuku Gyoen" ou "Yoyogi".
         - Exemplo: "Compras" -> "Cat Street" ou "Daikanyama T-Site".
      4. Se "Surpreenda-me" estiver ATIVO, ignore a lista de desejos (a menos que esteja vazia) e cure um itinerário único "Segredo Local" baseado APENAS na Vibe (Cansaço).
      5. Gere exatamente 3 atividades: Manhã, Tarde, Noite.
      6. ESTIME O TRÂNSITO para cada atividade a partir da anterior (ou da 'Estação de Tóquio' para a primeira).
         - Preço em JPY (aprox).
         - Estações (ex: 'Shinjuku -> Harajuku').
      7. Título e Descrição devem estar em PORTUGUÊS (PT-BR).

      OUTPUT JSON ARRAY:
      [
        {
          "title": "String (Nome do Local Específico)",
          "description": "String (Por que isso combina com a vibe - EM PT-BR)",
          "location_address": "String (Área/Bairro)",
          "ai_metadata": { 
            "tags": ["String"],
            "transit_info": {
              "mode": "walking" | "transit",
              "duration_min": Number,
              "price": Number, 
              "stations": "String"
            }
          }
        }
      ]
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // Clean JSON
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const plan = JSON.parse(cleaned);

    if (!Array.isArray(plan)) throw new Error('Invalid AI response');

    interface AIActivity {
      title: string;
      description: string;
      location_address: string;
      ai_metadata: any; // Keeping this loose as it mirrors our DB JSON
    }

    // 3. Map to ActivityInsert
    const activities: ActivityInsert[] = plan.map((item: AIActivity) => ({
      // day_id will be assigned by the UI/Server Action saving logic
      day_id: '', 
      title: item.title,
      description: item.description,
      type: 'suggestion',
      location_address: item.location_address,
      ai_metadata: item.ai_metadata, // Now contains transit_info
      start_time: null,
      end_time: null,
      location_lat: null,
      location_lng: null,
      
      // Slice 9 Defaults
      completed_at: null,
      rating: null,
      review_text: null,
      cost_actual: null,
      currency: null,
      photos_url: null,
      
      votes_count: 0,
      status: 'pending',
    }));

    return { success: true, data: activities };

  } catch (e) {
    console.error('Concierge Error:', e);
    return { error: 'Falha ao gerar plano: ' + (e instanceof Error ? e.message : 'Erro Desconhecido') };
  }
}
