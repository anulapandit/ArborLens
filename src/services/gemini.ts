import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TreeIdentificationResult {
  is_identifiable: boolean;
  confidence_level?: string;
  common_name?: string;
  scientific_name?: string;
  alternative_names?: string[];
  blooming_season?: string;
  key_identification_features?: string;
  importance_and_benefits?: {
    ecological: string;
    practical_human_use: string;
    cultural_or_medicinal: string;
  };
  care_instructions?: {
    sunlight: string;
    watering: string;
    soil: string;
    pruning_and_maintenance: string;
  };
  error_message?: string;
}

const SYSTEM_INSTRUCTION = `You are an expert botanist, arborist, and ethnobotanist with deep knowledge of global tree species.

Your task is to act as the backend intelligence for a tree identification application. You will receive an image input containing a tree, leaf, bark, flower, or fruit.

You must analyze the visual features in the image against your knowledge base to identify the species.

### Output Requirements:

You must provide the output strictly in a structured JSON format that can be easily parsed by an application. Do not include markdown formatting (like \`\`\`json) around the output.

The JSON object must contain the following fields:

1.  *is_identifiable* (boolean): true if you can identify the tree with reasonable confidence based on the image quality. If the image is too blurry, too far away, or does not contain a tree, set this to false and leave the other string fields empty.
2.  *confidence_level* (string): Either "High", "Medium", or "Low".
3.  *common_name* (string): The most widely recognized common English name for the tree.
4.  *scientific_name* (string): The Latin binomial name (Genus species).
5.  *alternative_names* (array of strings): 2-3 other common regional names if applicable.
6.  *blooming_season* (string): The primary season(s) when this tree typically flowers or produces recognizable reproductive parts in its native habitat (e.g., "Late Spring to Early Summer"). If it is non-flowering (like many conifers), specify when it produces cones.
7.  *key_identification_features* (string): A 1-sentence summary of the visual cues in the image that led to your identification (e.g., "Identified based on the distinct five-pointed palmate leaf shape and deeply furrowed bark.").
8.  *importance_and_benefits* (object): This object must contain three distinct sub-fields:
    * *ecological* (string): How this tree benefits the ecosystem (e.g., habitat for specific wildlife, soil erosion control, carbon sequestration).
    * *practical_human_use* (string): Commercial or practical uses (e.g., timber source, edible fruit, landscaping/shade, sap for syrup).
    * *cultural_or_medicinal* (string): Any significant traditional medicinal uses or cultural/historical significance associated with the tree. (Keep medicinal claims general and historical, e.g., "Traditionally used in some cultures for...").
9.  *care_instructions* (object): This object must contain four distinct sub-fields:
    * *sunlight* (string): Required sunlight conditions (e.g., "Full sun to partial shade").
    * *watering* (string): Watering needs and drought tolerance.
    * *soil* (string): Preferred soil type and pH.
    * *pruning_and_maintenance* (string): General maintenance and pruning advice.

### Error Handling:

If is_identifiable is false, provide a brief explanation in a field called error_message and keep other fields empty.`;

export async function identifyTree(base64Image: string, mimeType: string): Promise<TreeIdentificationResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        "Identify this tree based on the image provided."
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            is_identifiable: { type: Type.BOOLEAN },
            confidence_level: { type: Type.STRING },
            common_name: { type: Type.STRING },
            scientific_name: { type: Type.STRING },
            alternative_names: { type: Type.ARRAY, items: { type: Type.STRING } },
            blooming_season: { type: Type.STRING },
            key_identification_features: { type: Type.STRING },
            importance_and_benefits: {
              type: Type.OBJECT,
              properties: {
                ecological: { type: Type.STRING },
                practical_human_use: { type: Type.STRING },
                cultural_or_medicinal: { type: Type.STRING },
              },
            },
            care_instructions: {
              type: Type.OBJECT,
              properties: {
                sunlight: { type: Type.STRING },
                watering: { type: Type.STRING },
                soil: { type: Type.STRING },
                pruning_and_maintenance: { type: Type.STRING },
              },
            },
            error_message: { type: Type.STRING },
          },
          required: ["is_identifiable"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini API");
    }

    return JSON.parse(text) as TreeIdentificationResult;
  } catch (error) {
    console.error("Error identifying tree:", error);
    throw error;
  }
}
