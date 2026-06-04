import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyCI9Zt52gOdHvJYmYL3E95nAG8DjoR4vEk');

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
    const result = await model.embedContent({
      content: { role: "user", parts: [{ text: "hello" }] },
      outputDimensionality: 768
    });
    console.log("gemini-embedding-2 with 768 SUCCESS, length:", result.embedding.values.length);
  } catch (e) {
    console.error("gemini-embedding-2 ERROR:", e.message);
  }
}

test();
