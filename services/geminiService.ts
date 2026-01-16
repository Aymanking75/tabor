
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { TrafficDataPoint, Booking } from "../types";

/**
 * مساعد لاختيار المصطلح المناسب بناءً على التصنيف واللغة
 */
function getTargetTerm(category: string, lang: string): string {
  const isAr = lang === 'ar';
  switch (category) {
    case 'Healthcare':
      return isAr ? 'المريض' : 'patient';
    case 'Government':
      return isAr ? 'المواطن' : 'citizen';
    case 'Finance':
    case 'Telecom':
      return isAr ? 'العميل' : 'client';
    default:
      return isAr ? 'الزبون' : 'customer';
  }
}

export async function generateQueueAnalytics(history: TrafficDataPoint[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Analyze this hourly queue traffic data for an organization:
    ${JSON.stringify(history)}
    
    Tasks:
    1. Identify peak hours.
    2. Predict traffic for the next 4 hours using linear logic.
    3. Suggest staff optimization (how many tellers/doctors needed).
    
    Return the response in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            peakHours: { type: Type.ARRAY, items: { type: Type.STRING } },
            predictions: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: {
                  hour: { type: Type.STRING },
                  expectedLoad: { type: Type.NUMBER }
                }
              } 
            },
            recommendation: { type: Type.STRING },
            staffingAdvice: { type: Type.STRING }
          },
          required: ["peakHours", "predictions", "recommendation", "staffingAdvice"]
        }
      }
    });

    const text = response.text?.trim();
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}

export async function generatePatientReportSummary(bookings: Booking[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Generate a high-level executive summary for a patient management report.
    Data provided: ${JSON.stringify(bookings.map(b => ({
      name: b.userName,
      status: b.status,
      isVip: b.is_vip,
      time: new Date(b.timestamp).toLocaleTimeString()
    })))}

    Tasks:
    1. Summarize the patient flow (VIP vs Regular).
    2. Comment on the completion rate.
    3. Provide one key actionable insight for the hospital manager.

    Return the response in JSON format with fields: summary, vipInsights, completionStats, actionableAdvice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            vipInsights: { type: Type.STRING },
            completionStats: { type: Type.STRING },
            actionableAdvice: { type: Type.STRING }
          },
          required: ["summary", "vipInsights", "completionStats", "actionableAdvice"]
        }
      }
    });

    const text = response.text?.trim();
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error("Report Generation Error:", error);
    return null;
  }
}

/**
 * Generates an AI voice announcement for service completion with contextual labels.
 */
export async function generateCompletionAnnouncement(userName: string, orgName: string, category: string, lang: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const term = getTargetTerm(category, lang);
  const prompt = lang === 'ar' 
    ? `بصوت مذيع رسمي، قل: انتباه، تم الانتهاء من خدمة ${term} ${userName} في ${orgName}. شكراً لزيارتكم.`
    : `Attention, service completed for ${term} ${userName} at ${orgName}. Thank you for your visit.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: lang === 'ar' ? 'Kore' : 'Zephyr' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Announcement Error:", error);
    return null;
  }
}

/**
 * Generates an AI voice announcement for booking confirmation with contextual labels.
 */
export async function generateBookingAnnouncement(userName: string, orgName: string, category: string, queueNum: string, waitTime: number, lang: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const term = getTargetTerm(category, lang);
  const prompt = lang === 'ar' 
    ? `بصوت ترحيبي، قل: أهلاً بك يا ${term} ${userName}. تم تأكيد حجزك في ${orgName} برقم تذكرة ${queueNum}. مدة الانتظار المتوقعة هي ${waitTime} دقيقة.`
    : `Welcome ${term} ${userName}. Your booking at ${orgName} is confirmed with ticket number ${queueNum}. Expected wait time is ${waitTime} minutes.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: lang === 'ar' ? 'Kore' : 'Zephyr' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Booking Error:", error);
    return null;
  }
}
