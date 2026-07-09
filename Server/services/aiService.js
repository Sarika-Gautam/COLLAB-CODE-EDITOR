import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// ===============================
// SHARED CALL HELPER
// ===============================

const callGemini = async (prompt) => {

  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();

};

// ===============================
// EXPLAIN CODE
// ===============================

export const explainCode = async (code, language) => {

  const prompt = `You are a helpful coding tutor. Explain the following ${language} code in simple, clear terms for a student learning to code. Break down what it does step by step. Keep it concise (under 200 words).

Code:
\`\`\`${language}
${code}
\`\`\`

Explanation:`;

  return await callGemini(prompt);

};

// ===============================
// REVIEW CODE
// ===============================

export const reviewCode = async (code, language) => {

  const prompt = `You are an experienced code reviewer. Review the following ${language} code and provide constructive feedback on: code quality, potential bugs, best practices, and readability. Be concise and use bullet points. Keep it under 250 words.

Code:
\`\`\`${language}
${code}
\`\`\`

Review:`;

  return await callGemini(prompt);

};

// ===============================
// FIX BUGS
// ===============================

export const fixCode = async (code, language) => {

  const prompt = `You are a debugging expert. Analyze the following ${language} code for bugs or errors. If you find any, provide the corrected code and briefly explain what was wrong. If there are no bugs, say so clearly. Format your response with a short explanation followed by the corrected code in a code block.

Code:
\`\`\`${language}
${code}
\`\`\`

Response:`;

  return await callGemini(prompt);

};

// ===============================
// OPTIMIZE CODE
// ===============================

export const optimizeCode = async (code, language) => {

  const prompt = `You are a performance optimization expert. Analyze the following ${language} code and suggest optimizations for better performance, efficiency, or cleaner structure. Provide the optimized code along with a brief explanation of what changed and why.

Code:
\`\`\`${language}
${code}
\`\`\`

Response:`;

  return await callGemini(prompt);

};

// ===============================
// COMPLEXITY ANALYSIS
// ===============================

export const analyzeComplexity = async (code, language) => {

  const prompt = `You are an algorithms expert. Analyze the following ${language} code and provide its Time Complexity and Space Complexity in Big-O notation. Briefly justify your answer in 2-3 sentences.

Code:
\`\`\`${language}
${code}
\`\`\`

Analysis:`;

  return await callGemini(prompt);

};

// ===============================
// GENERATE CODE FROM DESCRIPTION
// ===============================

export const generateCode = async (description, language) => {

  const prompt = `You are a code generator. Write clean, working ${language} code based on this description: "${description}". Only return the code in a code block, with minimal comments explaining key parts.

Code:`;

  return await callGemini(prompt);

};
