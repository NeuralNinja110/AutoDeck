import OpenAI from "openai";

/*
Follow these instructions when using this blueprint:
1. Note that the newest OpenAI model is "gpt-5" which was released August 7, 2025. Always prefer using gpt-5 as the latest model.
2. Use the response_format: { type: "json_object" } option
3. Request output in JSON format in the prompt
*/

export class OpenAIService {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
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
      const response = await this.client.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a presentation expert that creates well-structured slide content from text. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return result;
    } catch (error) {
      throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateSpeakerNotes(slideTitle: string, slideContent: string): Promise<string> {
    const prompt = `Generate speaker notes for this slide:
Title: ${slideTitle}
Content: ${slideContent}

Provide detailed talking points that a presenter could use.`;

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a presentation coach helping create speaker notes."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.6,
      });

      return response.choices[0].message.content || "";
    } catch (error) {
      throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
