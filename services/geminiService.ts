import { GoogleGenAI } from "@google/genai";
import { SearchResult, GunplaInfo, Source } from "../types";

const SYSTEM_INSTRUCTION = `
You are a specialized Gundam Database assistant.
Your goal is to search for Gundam products based on the user's query.

SCOPE UPDATE:
You must search for BOTH:
1. **Gunpla (Plastic Models)**: PG, MG, RG, HG, EG, SD, RE/100, Full Mechanics.
2. **Finished Figures (Action Figures)**: METAL BUILD, ROBOT Spirits (ROBOT魂), GFFMC (Gundam Fix Figuration Metal Composite), METAL ROBOT Spirits, Ka signature, NXEDGE STYLE.

Output Rules:
1. Search for the query using the 'googleSearch' tool to find accurate release dates and prices.
2. Find 9-12 distinct items that match the query best.
3. OUTPUT FORMAT: You must strictly output a valid JSON array wrapped in a markdown code block (\`\`\`json ... \`\`\`).
4. LANGUAGE REQUIREMENT:
   - **Product Name**: MUST be in **JAPANESE** (Official Product Name, e.g., 'METAL BUILD ストライクフリーダムガンダム' or 'ROBOT魂 <SIDE MS> ガンダムエアリアル').
   - **Description & Series**: MUST be in **Traditional Chinese (繁體中文)**.
   - **Grade/Category**: Use standard acronyms or names (HG, MG, RG, METAL BUILD, ROBOT魂, GFFMC).
5. The JSON schema for each item must be:
   {
     "id": "string (unique)",
     "name": "string (Official Product Name in JAPANESE)",
     "grade": "string (HG, MG, RG, METAL BUILD, ROBOT魂, GFFMC, etc.)",
     "scale": "string (1/144, 1/100, Non-scale, etc.)",
     "series": "string (The anime series in Traditional Chinese)",
     "release_date": "string (YYYY-MM or Year)",
     "price": "string (e.g., '4,500 JPY' or '38,500 JPY')",
     "description": "string (A concise 1-2 sentence description in Traditional Chinese)",
     "tags": ["string", "string"]
   }
6. Do not include introductory text outside the JSON block.
`;

export const searchGunplaModels = async (query: string, excludeNames: string[] = []): Promise<SearchResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let prompt = `請搜尋與 "${query}" 相關的鋼彈模型或完成品(Metal Build, Robot魂等)。請回傳 9 到 12 筆結果。
    重要規則：
    1. 模型名稱(name)請務必使用「日文原文」。
    2. 描述(description)與系列(series)請用「繁體中文」回答。
    3. 結果請以 JSON 陣列格式回傳。`;

    // If we have existing items, ask the model to find different ones
    if (excludeNames.length > 0) {
      prompt += `\n\n【排除清單】：請**不要**包含以下這些名稱的產品 (因為已經顯示過了)，請尋找與這些不同的其他相關產品：
      ${JSON.stringify(excludeNames.slice(0, 20))}... (以及其他已展示項目)`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const text = response.text || "";
    
    // Extract sources if available
    const rawSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: Source[] = rawSources
      .filter(chunk => chunk.web?.uri && chunk.web?.title)
      .map(chunk => ({
        title: chunk.web!.title!,
        url: chunk.web!.uri!
      }));

    // Parse JSON from Markdown
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    let items: GunplaInfo[] = [];

    if (jsonMatch && jsonMatch[1]) {
      try {
        items = JSON.parse(jsonMatch[1]);
      } catch (e) {
        console.error("Failed to parse JSON block from Gemini response", e);
        // Fallback
        try {
           items = JSON.parse(text);
        } catch(e2) {
           console.error("Failed to parse raw text as JSON", e2);
        }
      }
    } else {
        try {
            items = JSON.parse(text);
        } catch(e) {
             console.warn("No JSON found in response");
        }
    }

    return { items, sources };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
