import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { AppConfig, PhaseId, AIContentResponse, UserStory } from "../types";

export const generateSDLCContent = async (
  apiKey: string,
  config: AppConfig,
  phase: PhaseId,
  phaseTitle: string
): Promise<AIContentResponse | null> => {
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  
  const methodologyLabel = config.methodologyScore < 40 ? 'Agile-Heavy' : config.methodologyScore > 60 ? 'Waterfall-Heavy' : 'Hybrid/Balanced';
  const complexityLabel = ['Very Simple', 'Simple', 'Medium', 'Complex', 'Very Complex'][config.complexityScore - 1];

  const systemPrompt = `You are an expert Technical Program Manager and Solutions Architect. 
  Your task is to generate specific, actionable, and high-quality SDLC artifacts.
  
  Context:
  - Project Type: ${config.projectType}
  - Methodology: ${methodologyLabel} (Score: ${config.methodologyScore}/100)
  - Complexity: ${complexityLabel}
  - Current Phase: ${phaseTitle}
  
  Generate output specifically tailored to these parameters. Avoid generic advice.
  `;

  // Define schema for structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      prompts: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            text: { type: Type.STRING },
            category: { type: Type.STRING }
          }
        }
      },
      checklist: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      metrics: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            value: { type: Type.STRING },
            unit: { type: Type.STRING }
          }
        }
      },
      template: {
        type: Type.STRING,
        description: "A markdown formatted template string for a document relevant to this phase."
      },
      codeSnippets: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            language: { type: Type.STRING },
            code: { type: Type.STRING },
            description: { type: Type.STRING }
          }
        }
      }
    },
    required: ["prompts", "checklist", "metrics", "template", "codeSnippets"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a JSON object containing 3 distinct prompts for LLMs to help with this phase, 
      a 6-item success checklist, 3 key success metrics with target values, a brief markdown template for the primary document of this phase, 
      and 2-3 relevant code snippets or configuration files (e.g. boilerplate, scripts, yaml config) that would be useful in this phase.`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIContentResponse;
    }
    return null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateUserStories = async (
    apiKey: string,
    config: AppConfig,
    details: {
        projectName: string;
        featureDescription: string;
        targetAudience: string;
    }
): Promise<UserStory[]> => {
    if (!apiKey) throw new Error("API Key required");

    const ai = new GoogleGenAI({ apiKey });
    
    const methodologyLabel = config.methodologyScore < 40 ? 'Agile' : config.methodologyScore > 60 ? 'Waterfall' : 'Hybrid';

    const systemPrompt = `You are a detailed-oriented Product Owner and Business Analyst.
    Generate high-quality user stories based on the provided feature description.
    Project: ${details.projectName} (${config.projectType})
    Methodology: ${methodologyLabel}
    Audience: ${details.targetAudience}
    
    Ensure stories follow the INVEST criteria.`;

    const responseSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                asA: { type: Type.STRING },
                iWant: { type: Type.STRING },
                soThat: { type: Type.STRING },
                acceptanceCriteria: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                },
                priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                storyPoints: { type: Type.INTEGER }
            },
            required: ['title', 'asA', 'iWant', 'soThat', 'acceptanceCriteria', 'priority', 'storyPoints']
        }
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate 4-6 detailed user stories for the following feature: "${details.featureDescription}".
            Each story must have clear acceptance criteria.`,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        if (response.text) {
            const rawStories = JSON.parse(response.text);
            // Add client-side IDs
            return rawStories.map((s: any) => ({
                ...s,
                id: Math.random().toString(36).substr(2, 9)
            }));
        }
        return [];
    } catch (error) {
        console.error("Gemini User Story Error:", error);
        throw error;
    }
}