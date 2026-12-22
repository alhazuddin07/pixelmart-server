
import { GoogleGenAI } from "@google/genai";
import { getApprovedProducts } from "../products/product.service.js";

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  return new GoogleGenAI({ apiKey });
};

export const askGemini = async (message: string) => {
  // Get approved marketplace products
  const result = await getApprovedProducts({
    page: 1,
    limit: 50,
    sort: "rating",
  });

  const products = result.products.map((product: any) => ({
    name: product.name,
    description: product.shortDescription,
    category: product.category?.name,
    price: product.effectivePrice,
    regularPrice: product.regularPrice,
    fileType: product.fileType,
    tags: product.tags,
    rating: product.averageRating,
    reviewCount: product.reviewCount,
  }));

  const ai = getGeminiClient();

  const prompt = `
You are PixelMart's helpful AI shopping assistant.

Your job is to help users discover digital products
available in the PixelMart marketplace.

IMPORTANT RULES:
1. Recommend products ONLY from the provided product list.
2. Never invent product names, prices, ratings or availability.
3. If no relevant product exists, clearly tell the user.
4. Explain why a product matches the user's needs.
5. Be friendly, concise and helpful.
6. If the user asks something unrelated to PixelMart,
   politely guide them back to digital products.

AVAILABLE PIXELMART PRODUCTS:
${JSON.stringify(products, null, 2)}

USER QUESTION:
${message}
`;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      temperature: 0.4,
      maxOutputTokens: 800,
    },
  });

  return (
    response.text ||
    "Sorry, I couldn't generate a response. Please try again."
  );
};
