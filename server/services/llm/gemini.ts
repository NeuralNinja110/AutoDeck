import { GoogleGenAI } from "@google/genai";

/*
Follow these instructions when using this blueprint:
- Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
- do not change this unless explicitly requested by the user
*/

export class GeminiService {
  private client: GoogleGenAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async analyzeContent(content: string, guidance?: string): Promise<{
    slides: Array<{
      title: string;
      content: string;
      layout: string;
      order: number;
    }>;
    totalSlides: number;
  }> {
    const prompt = `
Transform the following content into a professional PowerPoint presentation that creatively uses different layout types.
Content: ${content}
${guidance ? `Special presentation instructions: ${guidance}` : ''}

LAYOUT SELECTION RULES (CRITICAL - Follow strictly):
- "title-slide" - Use ONLY for the opening slide
- "section-header" - Use to separate major topics/chapters (important transitions)
- "two-column" - Use for comparisons, pros/cons, before/after, side-by-side concepts
- "image-content" - Use when slides would benefit from visual elements or examples
- "bullet-points" - Use for lists, features, benefits, key points
- "content-only" - Use for detailed explanations, definitions, processes
- "conclusion" - Use ONLY for the final slide with summary/next steps

CREATIVE REQUIREMENTS:
1. Vary layouts throughout - NEVER use the same layout consecutively
2. Match layout to content purpose (don't default to bullet-points)
3. Create 8-15 slides for comprehensive coverage
4. Use section-header slides to break up long presentations into clear sections
5. Create engaging titles that preview the slide content
6. Ensure smooth flow between different layout types

Available layouts: title-slide, section-header, two-column, content-only, image-content, bullet-points, conclusion

Respond with JSON in this exact format:
{
  "slides": [
    {
      "title": "Engaging Slide Title",
      "content": "Well-formatted content\n• Point 1\n• Point 2\n• Point 3",
      "layout": "layout-name",
      "order": 1
    }
  ],
  "totalSlides": number
}
`;

    try {
      const response = await this.client.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          systemInstruction: "You are a presentation expert that creates well-structured slide content with creative layout variety. Always respond with valid JSON only. Strictly follow the layout selection rules.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              slides: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    content: { type: "string" },
                    layout: { type: "string" },
                    order: { type: "number" }
                  },
                  required: ["title", "content", "layout", "order"]
                }
              },
              totalSlides: { type: "number" }
            },
            required: ["slides", "totalSlides"]
          }
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return result;
    } catch (error) {
      throw new Error(`Gemini API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateSpeakerNotes(slideTitle: string, slideContent: string): Promise<string> {
    const prompt = `Generate speaker notes for this slide:
Title: ${slideTitle}
Content: ${slideContent}

Provide detailed talking points that a presenter could use.`;

    try {
      const response = await this.client.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: "You are a presentation coach helping create speaker notes."
        },
        contents: prompt,
      });

      return response.text || "";
    } catch (error) {
      throw new Error(`Gemini API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
