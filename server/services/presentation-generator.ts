import { OpenAIService } from './llm/openai';
import { AnthropicService } from './llm/anthropic';
import { GeminiService } from './llm/gemini';
import { PowerPointProcessor } from './powerpoint-processor-simple';
import { TemplateMetadata, SlideData, GenerationProgress } from '@shared/schema';

export class PresentationGenerator {
  private powerpointProcessor: PowerPointProcessor;

  constructor() {
    this.powerpointProcessor = new PowerPointProcessor();
  }

  async generatePresentation(
    content: string,
    guidance: string | undefined,
    llmProvider: string,
    model: string,
    apiKey: string,
    templateBuffer?: Buffer,
    onProgress?: (progress: GenerationProgress) => void
  ): Promise<{
    slides: SlideData[];
    templateMetadata: TemplateMetadata;
    pptxBuffer: Buffer;
    pdfBuffer: Buffer;
  }> {
    try {
      // Step 1: Extract template metadata
      onProgress?.({
        step: 'template',
        progress: 20,
        message: 'Extracting template styles...'
      });

      const templateMetadata = templateBuffer 
        ? await this.powerpointProcessor.extractTemplateMetadata(templateBuffer)
        : this.getDefaultTemplateMetadata();

      // Step 2: Analyze content with LLM
      onProgress?.({
        step: 'analysis',
        progress: 40,
        message: 'Analyzing content with AI...'
      });

      const llmService = this.createLLMService(llmProvider, apiKey);
      const analysisResult = await llmService.analyzeContent(content, guidance);

      // Step 3: Generate slides
      onProgress?.({
        step: 'slides',
        progress: 60,
        message: 'Generating slide structure...'
      });

      const slides: SlideData[] = analysisResult.slides.map((slide, index) => ({
        id: `slide-${index + 1}`,
        title: slide.title,
        content: slide.content,
        layout: slide.layout,
        order: slide.order
      }));

      // Step 4: Generate PowerPoint
      onProgress?.({
        step: 'powerpoint',
        progress: 80,
        message: 'Creating PowerPoint presentation...'
      });

      const pptxBuffer = await this.powerpointProcessor.generatePowerPoint(
        analysisResult.slides,
        templateMetadata
      );

      // Step 5: Generate PDF
      onProgress?.({
        step: 'pdf',
        progress: 90,
        message: 'Converting to PDF...'
      });

      const pdfBuffer = await this.powerpointProcessor.generatePDF(
        analysisResult.slides,
        templateMetadata
      );

      onProgress?.({
        step: 'complete',
        progress: 100,
        message: 'Presentation generated successfully!'
      });

      return {
        slides,
        templateMetadata,
        pptxBuffer,
        pdfBuffer
      };
    } catch (error) {
      throw new Error(`Presentation generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  createLLMService(provider: string, apiKey: string) {
    switch (provider) {
      case 'openai':
        return new OpenAIService(apiKey);
      case 'anthropic':
        return new AnthropicService(apiKey);
      case 'google':
        return new GeminiService(apiKey);
      default:
        throw new Error(`Unsupported LLM provider: ${provider}`);
    }
  }

  private getDefaultTemplateMetadata(): TemplateMetadata {
    return {
      colors: [
        "#22c55e", // Primary green
        "#16a34a", // Accent green
        "#1e40af", // Secondary blue
        "#374151", // Dark gray
        "#f8fafc", // Light gray
        "#ffffff"  // White
      ],
      fonts: [
        "Inter",
        "Arial",
        "Calibri"
      ],
      layouts: [
        "title-slide",
        "title-content",
        "two-column",
        "content-only"
      ],
      images: []
    };
  }
}
