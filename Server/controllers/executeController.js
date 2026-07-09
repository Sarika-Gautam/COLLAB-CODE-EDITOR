import { executeCode } from "../services/judge0Service.js";

export const runCode = async (req, res) => {
  try {
    const { source_code, language_id, stdin } = req.body;
    console.log("Received Source Code:");
    console.log(source_code);

    // Validation
    if (!source_code || !language_id) {
      return res.status(400).json({
        success: false,
        message: "Source code and language are required",
      });
    }

    const result = await executeCode(
      source_code,
      language_id,
      stdin
    );

    res.status(200).json({
      success: true,
      result,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};