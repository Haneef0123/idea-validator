import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not set in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// We use flash for research and PRD for speed and solid reasoning.
const MODEL_NAME = "gemini-2.5-flash"; 
// We use flash-image for design generation
const IMAGE_MODEL_NAME = "gemini-2.5-flash-image";

// Helper for simple retries to handle transient RPC errors
async function retryOperation<T>(operation: () => Promise<T>, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await operation();
    } catch (error: any) {
      if (i === retries - 1) throw error;
      // Wait 1s, 2s, 4s...
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }
  throw new Error("Operation failed after retries");
}

export const generateResearch = async (idea: string): Promise<string> => {
  return retryOperation(async () => {
    const ai = getClient();
    const prompt = `
      You are a world-class Product Researcher. 
      Conduct a quick but thorough simulated market research for this app idea: "${idea}".
      Identify:
      1. Core user problems.
      2. Potential competitors (real or hypothetical categories).
      3. Key differentiation opportunities.
      
      Keep it concise, bulleted, and factual. Focus on value proposition.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Failed to generate research.";
  });
};

export const generatePRD = async (idea: string, research: string): Promise<string> => {
  return retryOperation(async () => {
    const ai = getClient();
    const prompt = `
      You are a Visionary CEO. Using the following research, draft a crystal clear Product Requirements Document (PRD) for: "${idea}".
      
      Research Context:
      ${research}
      
      Structure the PRD with:
      1. **Executive Summary**: One compelling paragraph.
      2. **User Personas**: 2 distinct personas.
      3. **User Stories**: 3-5 critical user flows.
      4. **Functional Requirements**: The "Must Haves".
      5. **Success Metrics**: KPIs.
      
      Tone: Professional, inspiring, and decisive. Use Markdown.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Failed to generate PRD.";
  });
};

export const generateTechAnalysis = async (prd: string): Promise<string> => {
  return retryOperation(async () => {
    const ai = getClient();
    const prompt = `
      You are a pragmtic and experienced CTO. Analyze the following PRD and provide a technical breakdown.

      PRD Context:
      ${prd}

      Provide:
      1. **Tech Stack Recommendation**: Frontend, Backend, Database, AI models (if applicable). Explain WHY.
      2. **Architecture Diagram (Text description)**: How data flows.
      3. **Key Technical Challenges**: Potential bottlenecks or security risks.
      4. **Data Model**: Core entities and relationships.

      Tone: Technical, robust, safety-conscious. Use Markdown.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Failed to generate Tech Analysis.";
  });
};

export const generatePlan = async (techAnalysis: string): Promise<string> => {
  return retryOperation(async () => {
    const ai = getClient();
    const prompt = `
      You are a Senior Engineering Manager. Create a step-by-step Implementation Plan based on this technical analysis.

      Tech Context:
      ${techAnalysis}

      Provide:
      1. **Phase 1: MVP (Weeks 1-4)**: Specific tasks.
      2. **Phase 2: Polish & Scale (Weeks 5-8)**: Specific tasks.
      3. **CI/CD & Deployment Strategy**.

      Tone: Action-oriented, clear. Use Markdown.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Failed to generate Plan.";
  });
};

export const generateDesign = async (idea: string): Promise<string> => {
  return retryOperation(async () => {
    const ai = getClient();
    const prompt = `Create a high-fidelity, modern mobile app UI screen for: "${idea}". 
    The design should be clean, colorful, and professional, suitable for a Dribbble showcase. 
    Show a main dashboard or home screen view.`;

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
    });

    // Extract image part
    let imageMarkdown = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          imageMarkdown = `![Generated App Design](data:${mimeType};base64,${base64})`;
          break; // Stop after finding the first image
        }
      }
    }
    
    return imageMarkdown || "No design generated.";
  });
};