import { GoogleGenAI, GenerateContentResponse, Chat, Type } from "@google/genai";
import { ResumeData } from "../types";

// Helper to get API key (simulating the environment variable access)
const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.warn("API_KEY is missing from environment");
    return "";
  }
  return key;
};

// Initialize GenAI
const ai = new GoogleGenAI({ apiKey: getApiKey() });

/**
 * Chat with the AI Career Assistant
 */
export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "You are a helpful career coach and resume expert assistant named 'UnlockMe Bot'. You help users improve their resumes and answer career questions.",
    },
  });
};

/**
 * Parse a PDF resume using Gemini 2.5 Flash
 */
export const parseResumeFromPdf = async (pdfBase64: string): Promise<Partial<ResumeData>> => {
  const base64Data = pdfBase64.split(',')[1] || pdfBase64;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Data
            }
          },
          {
            text: `Analyze the uploaded resume PDF and extract structured data to populate a professional interactive resume profile.
            
            Your goal is to extract information accurately and format it for a "Teaser" vs "Full Unlock" experience.
            
            1. **Basic Info**: Extract Name, Title, Email, and LinkedIn.
            2. **Teaser Headline**: Create a 'hook'. This is NOT the job title. It is a 5-10 word value proposition sentence that makes someone want to click "Unlock".
            3. **Impact Highlights**: Extract 3-4 short, quantitative statistics or key facts. Examples: "10+ Years Experience", "Managed $5M Budget", "Ex-Google Engineer", "MBA Graduate". These should be punchy.
            4. **Summary**: Extract the professional summary. If it's too long, condense it to 3-4 impactful sentences.
            5. **Skills**: Extract key technical and soft skills. Normalize them (e.g., "ReactJS" -> "React"). Limit to top 20.
            6. **Experience**: Extract work history. For the description, ensure it highlights achievements rather than just duties. Use bullet points (•) for readability within the text block.
            
            Return the result as a valid JSON object matching the schema.`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullName: { 
                type: Type.STRING,
                description: "The candidate's full legal name."
            },
            title: { 
                type: Type.STRING,
                description: "Current professional job title (e.g. 'Senior Product Designer')."
            },
            email: { 
                type: Type.STRING,
                description: "Email address found in contact info. Empty string if not found."
            },
            linkedinUrl: { 
                type: Type.STRING,
                description: "LinkedIn profile URL. Empty string if not found."
            },
            teaserHeadline: { 
                type: Type.STRING,
                description: "A catchy 5-10 word headline summarizing the candidate's unique value (e.g. 'Driving 10x growth through data-driven design')."
            },
            impactHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 3-4 short key stats/facts (e.g. '8 Yrs Exp', '$10M Revenue')."
            },
            summary: { 
                type: Type.STRING,
                description: "A professional summary or bio (3-4 sentences)."
            },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of top 15-20 relevant skills."
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING, description: "Job title for this role." },
                  company: { type: Type.STRING, description: "Company name." },
                  period: { type: Type.STRING, description: "Employment period (e.g. 'Jan 2020 - Present')." },
                  description: { type: Type.STRING, description: "Description of role and achievements. Use '• ' for bullet points." }
                }
              },
              description: "Work history, ordered by most recent first."
            }
          },
          required: ["fullName", "title", "teaserHeadline", "summary", "skills", "experience"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No extracted text returned from AI");
    
    // Parse the JSON response
    const parsedData = JSON.parse(text);
    return parsedData;

  } catch (error) {
    console.error("PDF Parsing failed:", error);
    throw error;
  }
};

/**
 * Convert a file to Base64
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Generate an image using Gemini 3 Pro Image Preview
 */
export const generateImage = async (prompt: string, size: string = "1K"): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "1:1",
        },
      },
    });

    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image generation failed:", error);
    throw error;
  }
};

/**
 * Edit an image using Gemini 2.5 Flash Image
 */
export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
    // Ensure we have just the base64 data and mime type
    const match = base64Image.match(/^data:(.+);base64,(.+)$/);
    const mimeType = match ? match[1] : 'image/png';
    const base64Data = match ? match[2] : base64Image;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Data,
                            mimeType: mimeType
                        }
                    },
                    {
                        text: prompt
                    }
                ]
            }
        });

        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
        }
        throw new Error("No edited image returned");
    } catch (error) {
        console.error("Image edit failed:", error);
        throw error;
    }
};