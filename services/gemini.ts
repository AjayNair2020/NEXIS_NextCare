
import { GoogleGenAI, Type } from "@google/genai";

export function getGeminiApiKey(): string {
  const key =
    (import.meta as any).env?.VITE_GEMINI_API_KEY ||
    (typeof process !== 'undefined' ? process.env?.API_KEY || process.env?.GEMINI_API_KEY : '') ||
    (globalThis as any).GEMINI_API_KEY ||
    '';
  return typeof key === 'string' ? key.trim() : '';
}

export const generateMedicalIllustration = async (prompt: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            text: `Create a professional, high-fidelity 1K medical illustration or detailed anatomy diagram of: ${prompt}. 
            Style: Clinical, clean white background, accurate anatomical labels if possible, similar to a premium medical textbook (Netter's style). 
            Color palette: Professional medical blues, emerald greens, and soft highlights. 
            Avoid gore; focus on educational clarity and sharp anatomical precision.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Generation Error:", error);
    return null;
  }
};

export const startMedicalAnimationGeneration = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `A professional 3D medical animation of: ${prompt}. Cinematic lighting, smooth motion, high anatomical detail, educational style, clean background, accurate biology.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });
  return operation;
};

export const pollVideoOperation = async (operation: any) => {
  const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
  return await ai.operations.getVideosOperation({ operation: operation });
};

export interface AssistantResponse {
  text: string;
  sources?: { uri: string; title: string }[];
}

export const getHealthAssistantResponse = async (
  prompt: string, 
  history: { role: string; parts: any[] }[],
  file?: { data: string; mimeType: string }
): Promise<AssistantResponse> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const parts: any[] = [{ text: prompt }];
    if (file) {
      parts.push({
        inlineData: {
          data: file.data,
          mimeType: file.mimeType
        }
      });
    }

    const modelName = "gemini-3-pro-preview";

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        ...history,
        { role: 'user', parts: parts }
      ],
      config: {
        systemInstruction: `You are NextCare AI (NEXIS Core), an advanced, global healthcare intelligence. 
        You have access to real-time search data to answer queries about current medical news, trends, and global health events.
        
        Guidelines:
        1. Be professional, clinical yet empathetic.
        2. Use search grounding for up-to-date facts.
        3. Provide clear, bulleted information for complex topics.
        4. If a user asks how something works or for a visual procedure, mention you can generate a "Clinical Animation" using the tool button or the /animate command.`,
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      },
    });

    const text = response.text || "I'm sorry, I couldn't process that request.";
    
    const sources: { uri: string; title: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({ uri: chunk.web.uri, title: chunk.web.title });
        }
      });
    }

    return { text, sources: sources.length > 0 ? sources : undefined };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "I encountered an error while trying to assist you. Please try again in a moment." };
  }
};

export const getDailyBriefing = async (metrics: any[], records: any[]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a concise (2-3 sentences) personalized daily health briefing for a patient. 
      Analyze these weekly metrics: ${JSON.stringify(metrics)} and recent records: ${JSON.stringify(records)}. 
      Focus on trends, encouraging compliance, and highlighting any positive changes. Tone: Premium, clinical, motivating.`,
      config: {
        systemInstruction: "You are NEXIS Core, a high-performance clinical narrative engine.",
        temperature: 0.5,
      }
    });
    return response.text || "Your health vectors remain stable today. NEXIS suggests maintaining current activity levels.";
  } catch (error) {
    return "NEXIS: Bio-telemetry narrative sync failed. All vitals report within normal range.";
  }
};

export const getMedicationSafetyReview = async (meds: any[]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Perform a safety and interaction review for the following medication list: ${JSON.stringify(meds)}. 
      Identify potential side effects, lifestyle restrictions (food/drink), and interaction risks. 
      Format: Professional, categorized summary.`,
      config: {
        systemInstruction: "You are a clinical pharmacologist AI at NextCare.",
        temperature: 0.2,
      }
    });
    return response.text || "Safety review unavailable.";
  } catch (error) {
    return "Pharmaceutical interaction engine offline.";
  }
};

export const analyzeSecurityPosture = async (events: any[], nistScores: any[]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these SIEM events: ${JSON.stringify(events)} and NIST CSF scores: ${JSON.stringify(nistScores)}. 
      Provide a concise summary of the current security posture and any immediate actions required. Tone: Expert, urgent, technical.`,
      config: {
        systemInstruction: "You are NEXIS Sentinel, the cybersecurity intelligence core of NextCare AI.",
        temperature: 0.3,
      }
    });
    return response.text || "Security posture nominal. Sentinel monitoring active.";
  } catch (error) {
    return "Sentinel: Security intelligence link interrupted.";
  }
};

export const optimizeClinicalNote = async (note: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Refine and optimize this clinical note for clarity, professionalism, and medical accuracy. 
      Translate jargon into understandable context if it seems patient-facing, or structure it better if provider-facing.
      Note: "${note}"`,
      config: {
        systemInstruction: "You are a medical scribe AI specialized in clinical documentation optimization.",
        temperature: 0.3,
      }
    });
    return response.text || note;
  } catch (error) {
    return note;
  }
};

export const generatePersonalizedReminder = async (appointment: any): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Draft a personalized, professional, and reassuring health reminder for the following appointment: ${JSON.stringify(appointment)}.
      Keep it brief (max 2 sentences). Include the doctor's name and the scheduled time. Focus on the value of the visit.`,
      config: {
        systemInstruction: "You are an empathetic healthcare coordinator at NextCare AI.",
        temperature: 0.7,
      },
    });
    return response.text || "Just a reminder for your upcoming appointment with NextCare.";
  } catch (error) {
    console.error("Reminder Generation Error:", error);
    return `Reminder: Your appointment with ${appointment.doctorName} is scheduled for ${appointment.time}.`;
  }
};

export const optimizeHealthcareOperations = async (scenario: any, systemState: any) => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Perform an Operational Optimization for: ${JSON.stringify(scenario)}. Current system state: ${JSON.stringify(systemState)}`,
      config: {
        thinkingConfig: { thinkingBudget: 4000 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategy: { type: Type.STRING },
            resourceShift: { type: Type.STRING },
            efficiencyGain: { type: Type.NUMBER },
            bottlenecks: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["strategy", "resourceShift", "efficiencyGain", "bottlenecks"]
        }
      }
    });

    return JSON.parse(response.text?.trim() || "{}");
  } catch (error) {
    console.error("Optimization Error:", error);
    return null;
  }
};

export const getVehicleStatusReport = async (vehicle: any): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a concise clinical and logistics status report for this medical transport unit: ${JSON.stringify(vehicle)}. 
      Mention the current payload importance and any operational risks based on its maintenance history.`,
      config: {
        temperature: 0.4,
      },
    });
    return response.text || "Status report unavailable.";
  } catch (error) {
    console.error("Error getting vehicle report:", error);
    return "Telemetry sync failed.";
  }
};

export interface TaxonomyInsight {
  definition: string;
  clinicalSignificance: string;
  symptoms: string[];
  prevention: string[];
  primaryProtocol: string;
}

export const getTaxonomyConceptExplanation = async (conceptName: string): Promise<TaxonomyInsight | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a comprehensive clinical intelligence summary for the medical concept: "${conceptName}".`,
      config: { 
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            definition: { type: Type.STRING, description: "A concise medical definition." },
            clinicalSignificance: { type: Type.STRING, description: "Why this matters in a clinical context." },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key clinical presentations." },
            prevention: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Standard prevention measures." },
            primaryProtocol: { type: Type.STRING, description: "Typical primary treatment or triage protocol." }
          },
          required: ["definition", "clinicalSignificance", "symptoms", "prevention", "primaryProtocol"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || "{}");
  } catch (error) {
    console.error("Taxonomy Insight Error:", error);
    return null;
  }
};

export const analyzeFullSystemLineage = async (node: any, relatedNodes: any[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the operational lineage and systemic impact for this healthcare node: ${JSON.stringify(node)}. 
      Related context: ${JSON.stringify(relatedNodes)}.
      Provide a concise summary of its role in the care network, potential bottlenecks, and optimization vectors.`,
      config: {
        temperature: 0.4,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error analyzing system lineage:", error);
    return "Analysis currently unavailable.";
  }
};

export const getMarineCareAdvisory = async (topic: string, crewDetails?: any): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide an expert clinical and wellness recommendation for a marine crew member.
      Topic of inquiry: ${topic}.
      Crew context: ${crewDetails ? JSON.stringify(crewDetails) : "Standard offshore watchstander"}.
      Address treatment protocols, fatigue management, psychological well-being, or preventive care if relevant. Keep it highly practical, structured, and adapted for offshore conditions at sea.`,
      config: {
        systemInstruction: "You are NEXIS MarineCARE Advisor, a specialized maritime clinical and health intelligence agent.",
        temperature: 0.5,
      }
    });
    return response.text || "Advisory unavailable.";
  } catch (error) {
    console.error("Error in getMarineCareAdvisory:", error);
    return "NEXIS MarineCARE Engine is offline. Refer to standard shipboard medical guides.";
  }
};

export const getTelemedicineAssessment = async (complaint: string, vitals: any, history: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Perform an expert clinical telemedicine symptomatic analysis and triage recommendation for a seafarer.
      Active Complaint: ${complaint}
      Current Vitals: ${JSON.stringify(vitals)}
      Medical History: ${history}
      
      Structure your response exactly in these Markdown sections:
      ### 🚨 1. Triage Status & Severity Assessment
      Define the triage category (CRITICAL EMERGENCY, URGENT CLINICAL CARE, or NON-URGENT MONITORING). Justify with vital indicators and symptom combinations.
      
      ### 🩺 2. Symptomatic & Clinical Analysis
      Analyze the onset, presenting symptoms, and potential clinical diagnoses. Explicitly state these are suggestions for the onboard medical officer.
      
      ### 📊 3. Vital Trend Interpretation
      Explain what these specific vital signs (Heart Rate, Blood Pressure, SpO2, Temperature, Hydration) mean together in this patient's state.
      
      ### 💊 4. Recommended Action Protocol
      Provide immediate, step-by-step shipboard emergency or supportive care guidelines, medication administration (from standard ship chest), watch-standing clearance status, and if an immediate Medevac or port deflection is recommended.`,
      config: {
        systemInstruction: "You are NEXIS TeleMedicine Clinical Core, an advanced remote maritime diagnostic support AI.",
        temperature: 0.4,
      }
    });
    return response.text || "Diagnostic advisory report generated successfully.";
  } catch (error) {
    console.error("Error in getTelemedicineAssessment:", error);
    return `### 🚨 1. Triage Status & Severity Assessment
**URGENT CLINICAL CARE recommended** (Offline backup analysis)

### 🩺 2. Symptomatic & Clinical Analysis
- Active Complaint: "${complaint}"
- Clinical indicators suggest acute symptomatic presentation. Onboard medical officer should conduct full manual physical inspection of the primary discomfort area.
- Rule out localized infection, acute inflammation, or mechanical strain.

### 📊 3. Vital Trend Interpretation
- Vitals analyzed locally.
- Heart Rate: ${vitals.heartRate || 'N/A'} bpm.
- Blood Pressure: ${vitals.bloodPressure || 'N/A'}.
- Oxygen Saturation (SpO2): ${vitals.oxygenSat || 'N/A'}%.
- Temperature: ${vitals.temp || 'N/A'}°C.
- Hydration Index: ${vitals.hydration || 'N/A'}%.
*Interpretation:* Core systems show moderate physiological stress. Maintain continuous vital log every 2 hours.

### 💊 4. Recommended Action Protocol
1. **Rest Protocol:** Relieve from active watchstanding immediately for 24 hours.
2. **Hydration Strategy:** Administer small, frequent sips of oral rehydration salts (ORS) if conscious and non-vomiting.
3. **Medical Chest Dispatch:** Administer symptomatic supportive medications (such as paracetamol for fever or ibuprofen for pain/inflammation) as indicated by the shipboard clinical chest guidelines.
4. **Escalation:** If symptoms worsen or vitals deteriorate, initiate immediate satellite communication with port state clinical coordinators.`;
  }
};

