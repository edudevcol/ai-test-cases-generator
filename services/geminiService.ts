import { GoogleGenAI, Type } from "@google/genai";
import { TestCase, Priority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTestCases = async (inputContent: string): Promise<TestCase[]> => {
  const modelId = "gemini-2.5-flash"; 

  const systemInstruction = `
    Eres un Ingeniero de QA Senior experto en automatización y pruebas manuales.
    Tu tarea es analizar Historias de Usuario o Criterios de Aceptación y generar Casos de Prueba completos y profesionales.
    Asegúrate de que los casos de prueba cubran escenarios positivos (happy path), negativos y casos borde.
    Escribe en español claro, técnico y conciso.
  `;

  const prompt = `
    Analiza los siguientes requisitos y genera una lista de casos de prueba detallados:
    
    "${inputContent}"
    
    Clasifica la prioridad estrictamente como "Alta", "Media" o "Baja".
    Los 'steps' deben ser un array de strings representando la secuencia de acciones paso a paso.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            testCases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  summary: { type: Type.STRING, description: "Un título breve y resumido del caso de prueba en español" },
                  description: { type: Type.STRING, description: "Descripción detallada de lo que se está probando" },
                  preconditions: { type: Type.STRING, description: "Cualquier estado requerido antes de probar (ej: Usuario logueado)" },
                  steps: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Pasos numerados para ejecutar la prueba"
                  },
                  expectedResult: { type: Type.STRING, description: "Lo que debería suceder si la prueba es exitosa" },
                  priority: { type: Type.STRING, enum: ["Alta", "Media", "Baja"] }
                },
                required: ["summary", "description", "steps", "expectedResult", "priority"]
              }
            }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No se recibieron datos de Gemini");

    const parsedData = JSON.parse(jsonText);
    
    // Add unique IDs to the generated cases
    const results: TestCase[] = parsedData.testCases.map((tc: any) => ({
      ...tc,
      id: crypto.randomUUID(),
      steps: tc.steps || [],
      preconditions: tc.preconditions || "Ninguna",
      isSelected: true
    }));

    return results;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Error al generar casos de prueba. Por favor verifica tu API Key.");
  }
};