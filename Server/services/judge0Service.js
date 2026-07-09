import axios from "axios";

const JUDGE0_URL =
  "https://ce.judge0.com/submissions?base64_encoded=false&wait=true";

export const executeCode = async (
  source_code,
  language_id,
  stdin = ""
) => {
  try {
    const response = await axios.post(JUDGE0_URL, {
      source_code,
      language_id,
      stdin,
    });

    return response.data;
  } catch (error) {
    console.error(
      "Judge0 Error:",
      error.response?.data || error.message
    );

    throw new Error("Failed to execute code");
  }
};