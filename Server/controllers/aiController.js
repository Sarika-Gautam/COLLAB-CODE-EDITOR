import {
  explainCode,
  reviewCode,
  fixCode,
  optimizeCode,
  analyzeComplexity,
  generateCode,
} from "../services/aiService.js";

// ===============================
// SHARED VALIDATION
// ===============================

const validateCodeInput = (req, res) => {

  const { code, language } = req.body;

  if (!code || !code.trim()) {
    res.status(400).json({ success: false, message: "Code is required" });
    return null;
  }

  return { code, language: language || "javascript" };

};

// ===============================
// EXPLAIN
// ===============================

export const explainHandler = async (req, res) => {

  try {

    const input = validateCodeInput(req, res);
    if (!input) return;

    const explanation = await explainCode(input.code, input.language);

    res.status(200).json({ success: true, result: explanation });

  } catch (err) {

    console.error("AI explain error:", err.message);
    res.status(500).json({ success: false, message: "AI service failed. Try again." });

  }

};

// ===============================
// REVIEW
// ===============================

export const reviewHandler = async (req, res) => {

  try {

    const input = validateCodeInput(req, res);
    if (!input) return;

    const review = await reviewCode(input.code, input.language);

    res.status(200).json({ success: true, result: review });

  } catch (err) {

    console.error("AI review error:", err.message);
    res.status(500).json({ success: false, message: "AI service failed. Try again." });

  }

};

// ===============================
// FIX
// ===============================

export const fixHandler = async (req, res) => {

  try {

    const input = validateCodeInput(req, res);
    if (!input) return;

    const fixed = await fixCode(input.code, input.language);

    res.status(200).json({ success: true, result: fixed });

  } catch (err) {

    console.error("AI fix error:", err.message);
    res.status(500).json({ success: false, message: "AI service failed. Try again." });

  }

};

// ===============================
// OPTIMIZE
// ===============================

export const optimizeHandler = async (req, res) => {

  try {

    const input = validateCodeInput(req, res);
    if (!input) return;

    const optimized = await optimizeCode(input.code, input.language);

    res.status(200).json({ success: true, result: optimized });

  } catch (err) {

    console.error("AI optimize error:", err.message);
    res.status(500).json({ success: false, message: "AI service failed. Try again." });

  }

};

// ===============================
// COMPLEXITY
// ===============================

export const complexityHandler = async (req, res) => {

  try {

    const input = validateCodeInput(req, res);
    if (!input) return;

    const analysis = await analyzeComplexity(input.code, input.language);

    res.status(200).json({ success: true, result: analysis });

  } catch (err) {

    console.error("AI complexity error:", err.message);
    res.status(500).json({ success: false, message: "AI service failed. Try again." });

  }

};

// ===============================
// GENERATE
// ===============================

export const generateHandler = async (req, res) => {

  try {

    const { description, language } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, message: "Description is required" });
    }

    const code = await generateCode(description, language || "javascript");

    res.status(200).json({ success: true, result: code });

  } 

  catch (err) {
  console.error("========== AI CONTROLLER ERROR ==========");
  console.error(err);

  res.status(500).json({
    success: false,
    message: err.message,
  });
}
  }
