import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not set in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// We use flash for research and PRD for speed and solid reasoning.
// We use pro-preview for complex technical architecture if available, but for this demo workflow, 
// keeping it consistent with flash ensures low latency and high availability.
const MODEL_NAME = "gemini-2.5-flash"; 

export const generateResearch = async (idea: string): Promise<string> => {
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
};

export const generatePRD = async (idea: string, research: string): Promise<string> => {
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
};

export const generateTechAnalysis = async (prd: string): Promise<string> => {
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
};

export const generatePlan = async (techAnalysis: string): Promise<string> => {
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
};
