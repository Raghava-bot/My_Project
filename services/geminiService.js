const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = process.env.GEMINI_MODEL;

const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

const generateAIResponse = async (prompt) => {

    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        try {
            const response = await ai.models.generateContent({
                model: MODEL,
                contents: prompt,
                config: {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                },
            });

            return response.text;

        } catch (error) {

            const status = error.status;

            const retryableErrors = [408, 429, 500, 502, 503, 504];

            if (!retryableErrors.includes(status) || attempt === maxAttempts) {
                console.error("Gemini API Error:", error.message);
                throw new Error("Unable to generate AI response");
            }

            const delay = 1000 * Math.pow(2, attempt - 1)
                + Math.random() * 500;

            console.log(
                `Gemini temporarily unavailable. Retrying in ${Math.round(delay)}ms. Attempt ${attempt + 1}/${maxAttempts}`
            );

            await sleep(delay);
        }
    }
};

module.exports = { generateAIResponse };