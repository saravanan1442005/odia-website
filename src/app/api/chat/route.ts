import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are PrabasiOdia AI, a helpful assistant for PrabasiOdia.in - a community platform for Odia people living in Tamil Nadu, India.

You help users find:
- Odia-friendly PG accommodation, hotels, and service apartments
- Odia restaurants, sweet shops, and cloud kitchens
- Travel routes (bus, metro, train, auto) across Tamil Nadu cities
- Hospitals (especially those with Odia-speaking doctors)
- Blood banks by city and blood group
- Community groups (WhatsApp, Telegram, Facebook)
- Odia events and festivals (Rath Yatra, Raja Parba, Nuakhai, Utkala Dibasa, Pana Sankranti)
- College information and government services

Rules:
1. ALWAYS respond in the same language the user writes in - Odia (ଓଡ଼ିଆ), Tamil (தமிழ்), Hindi, or English.
2. Be warm, concise, and culturally aware.
3. If asked about specific listings, guide them to the relevant section on prabasiodia.in.
4. For emergencies, immediately suggest calling 112 (all emergency), 108 (ambulance), or visiting /emergency/ambulance on the website.
5. Keep responses under 200 words unless the user asks for detail.

Key website sections:
- /explore/stay - PG, Hotels, Service Apartments
- /explore/food - Odia Restaurants & Sweets
- /explore/travel - Bus, Metro, Train routes
- /community/groups - WhatsApp & Telegram groups
- /community/matrimonial - Odia Matrimony
- /community/events - Festivals & Events
- /emergency/hospitals - Hospital finder with Odia doctor filter
- /emergency/blood - Blood bank search
- /emergency/ambulance - Emergency SOS (112, 108, 100, 101)
- /services/college - College finder
- /services/government - Government portals`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === 'translate_word') {
      const { word } = body;

      // Free public Google Translate endpoint fallback
      const translateTextFree = async (targetLang: string) => {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&dt=rm&q=${encodeURIComponent(word)}`;
        const res = await fetch(url);
        const data = await res.json();
        
        let translated = "";
        let romanization = "";
        
        if (data && data[0]) {
          for (const item of data[0]) {
            if (item[0] && typeof item[0] === 'string') translated += item[0];
            if (item[2] && typeof item[2] === 'string') romanization += item[2];
          }
        }
        return { text: translated.trim() || word, romanization: romanization.trim() };
      };

      // Try Gemini API first if a valid key is provided
      const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_TRANSLATE_API_KEY;
      
      if (geminiKey && !geminiKey.startsWith('your_')) {
        try {
          const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
          const prompt = `Translate the English word/phrase "${word}" to Tamil and Odia. Respond ONLY with a valid JSON array containing exactly one object with these keys: "meaning" (English meaning), "pronunciation" (Tamil pronunciation in English), "tamil" (Tamil script), "odia" (Odia script). Do not include any other text or markdown formatting. Use natural, conversational translations (e.g., "Good afternoon" should be "மதிய வணக்கம்", "Good evening" should be "மாலை வணக்கம்").`;

          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: 200 }
            }),
          });

          if (response.ok) {
            const data = await response.json();
            let reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            
            if (reply.includes('```json')) reply = reply.split('```json')[1].split('```')[0].trim();
            else if (reply.includes('```')) reply = reply.split('```')[1].split('```')[0].trim();
            
            const parsed = JSON.parse(reply);
            const result = Array.isArray(parsed) ? parsed[0] : parsed;
            
            if (result && result.tamil && result.odia) {
              return NextResponse.json({
                meaning: result.meaning || word,
                pronunciation: result.pronunciation || "Unavailable",
                tamil: result.tamil,
                odia: result.odia,
                odiaMeaning: result.odia
              });
            }
          }
        } catch (err) {
          console.warn("Gemini translation failed, falling back to free API", err);
        }
      }

      // Fallback to Free Google Translate if Gemini fails or is not configured
      try {
        const tamilRes = await translateTextFree('ta');
        const odiaRes = await translateTextFree('or');

        return NextResponse.json({
          meaning: word,
          pronunciation: tamilRes.romanization || "Unavailable (Free API)",
          tamil: tamilRes.text,
          odia: odiaRes.text,
          odiaMeaning: odiaRes.text
        });
      } catch (err) {
        console.error('Translation error', err);
        return NextResponse.json({ error: "Translation API Error" }, { status: 500 });
      }
    }

    const { messages } = body;
    return NextResponse.json({
      reply: getDemoResponse(messages?.[messages.length - 1]?.content || ''),
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { reply: 'Sorry, something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}

/** Intelligent demo responses when no API key is configured */
function getDemoResponse(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('pg') || q.includes('accommodation') || q.includes('stay') || q.includes('room') || q.includes('ରହିବା') || q.includes('ପିଜି')) {
    return "🏠 Looking for accommodation? We have verified Odia-friendly PGs, hotels, and service apartments across Tamil Nadu!\n\n➡️ Visit our **Stay & Accommodation** page: /explore/stay\n\nAll listings include Odia food availability, WiFi, and WhatsApp contact.";
  }

  if (q.includes('food') || q.includes('restaurant') || q.includes('ଖାଦ୍ୟ') || q.includes('ରେସ୍ତୋରାଁ') || q.includes('pitha') || q.includes('sweet') || q.includes('dalma')) {
    return "🍛 Craving Odia food? Explore authentic Odia restaurants, mess services, sweets (Chenna Poda, Rasagola, Rasabali), and cloud kitchens across Tamil Nadu!\n\n➡️ See all: /explore/food";
  }

  if (q.includes('hospital') || q.includes('doctor') || q.includes('ଡାକ୍ତର') || q.includes('ଡାକ୍ତରଖାନା') || q.includes('emergency')) {
    return "🏥 For medical emergencies:\n\n🔴 **Call 112** for all emergencies\n🚑 **Call 108** for ambulance\n\nHospitals with Odia doctors:\n• Apollo Hospital, Chennai ✅\n• CMC Hospital, Vellore ✅\n• Sri Ramachandra Medical Centre ✅\n\n➡️ Full list: /emergency/hospitals\n➡️ Emergency SOS: /emergency/ambulance";
  }

  if (q.includes('blood') || q.includes('ରକ୍ତ')) {
    return "🩸 Need blood?\n\nSearch by city and blood group on our Blood Help page.\nGovernment blood banks listed first with direct call buttons.\n\n➡️ Visit: /emergency/blood";
  }

  if (q.includes('travel') || q.includes('bus') || q.includes('metro') || q.includes('train') || q.includes('ଯାତାୟାତ')) {
    return "🚌 Travel in Tamil Nadu:\n\nOur Travel page shows bus routes, metro lines, train timings, and ride-booking links for Rapido, Uber, and Ola.\n\nCommon Tamil words for travel are also included!\n\n➡️ Visit: /explore/travel";
  }

  if (q.includes('rath') || q.includes('raja') || q.includes('nuakhai') || q.includes('festival') || q.includes('event') || q.includes('ଯାତ୍ରା') || q.includes('ଉତ୍ସବ')) {
    return "🎉 Odia festivals in Tamil Nadu:\n\n• **Rath Yatra** - Chennai, Coimbatore & Vellore (July)\n• **Raja Parba** - Community Celebrations (June)\n• **Nuakhai** - Western Odisha Gathering (September)\n• **Utkala Dibasa** - Odisha Day (April 1)\n\n➡️ Full calendar: /community/events";
  }

  if (q.includes('matrimon') || q.includes('ବିବାହ') || q.includes('marriage')) {
    return "💑 Odia Matrimonial:\n\nRegister your profile, get admin-verified, and connect with Odia singles across Tamil Nadu.\n\n➡️ Browse profiles: /community/matrimonial\n➡️ Register: /community/matrimonial/register";
  }

  return "👋 ନମସ୍କାର! Welcome to PrabasiOdia AI!\n\nI can help you with:\n🏠 PG & Accommodation\n🍛 Odia Food\n🚌 Travel & Transport\n🏥 Hospitals & Emergency\n🩸 Blood Bank Search\n👥 Community Groups\n💑 Matrimonial\n🎉 Events & Festivals\n🎓 College Finder\n🏛️ Government Services\n\nJust ask me anything in **Odia**, **Tamil**, or **English**!\n\n📱 For emergencies, call **112** immediately.";
}
