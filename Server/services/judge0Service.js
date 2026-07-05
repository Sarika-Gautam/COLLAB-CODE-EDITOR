import axios from "axios";

const JUDGE0_URL = "https://judge0-ce.p.rapidapi.com/submissions";

const headers = {
  "Content-Type": "application/json",
  "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
  "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
};

export const executeCode = async (
  source_code,
  language_id,
  stdin = ""
) => {
  try {
    // Step 1: Submit Code
    const submission = await axios.post(
      `${JUDGE0_URL}?base64_encoded=false&wait=true`,
      {
        source_code,
        language_id,
        stdin,
      },
      { headers }
    );

    return submission.data;
  } catch (error) {
    console.error("Judge0 Error:", error.message);
    throw error;
  }
};