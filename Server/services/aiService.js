import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ===============================
// SHARED CALL HELPER
// ===============================

const callGemini = async (prompt) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return response.text;
  } catch (err) {
    console.error("========== GEMINI ERROR ==========");
    console.error(err);
    throw err;
  }
};

// ===============================
// EXPLAIN
// ===============================

export const explainCode = async (code, language) => {
  return await callGemini(`
You are a coding tutor.

Explain this ${language} code in simple Hinglish.

Code:
${code}
`);
};

// ===============================
// REVIEW
// ===============================

export const reviewCode = async (code, language) => {
  return await callGemini(`
Review this ${language} code.

Tell:
- Bugs
- Best Practices
- Improvements

Code:
${code}
`);
};

// ===============================
// FIX
// ===============================

export const fixCode = async (code, language) => {
  return await callGemini(`
Fix this ${language} code.

Return only corrected code with explanation.

Code:
${code}
`);
};

// ===============================
// OPTIMIZE
// ===============================

export const optimizeCode = async (code, language) => {
  return await callGemini(`
Optimize this ${language} code.

Explain changes.

Code:
${code}
`);
};

// ===============================
// COMPLEXITY
// ===============================

export const analyzeComplexity = async (code, language) => {
  return await callGemini(`
Find Time Complexity and Space Complexity.

Explain briefly.

Language:
${language}

Code:
${code}
`);
};

// ===============================
// GENERATE
// ===============================

export const generateCode = async (description, language) => {
  return await callGemini(`
Write clean ${language} code.

Task:
${description}
`);
};

