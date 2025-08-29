import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { PresentationGenerator } from "./services/presentation-generator";
import { generatePresentationSchema } from "@shared/schema";
import multer from "multer";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  const presentationGenerator = new PresentationGenerator();

  // Health check endpoint for Docker
  app.get("/health", (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // Generate presentation endpoint
  app.post("/api/generate-presentation", upload.single('templateFile'), async (req, res) => {
    try {
      const { content, guidance, llmProvider, model, apiKey } = req.body;
      
      // Validate request
      const validatedData = generatePresentationSchema.parse({
        content,
        guidance,
        llmProvider,
        model,
        apiKey,
        templateFile: req.file
      });

      const templateBuffer = req.file?.buffer;

      // Track progress via SSE if client supports it
      const isSSE = req.headers.accept?.includes('text/event-stream');
      
      if (isSSE) {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        });

        const sendProgress = (progress: any) => {
          res.write(`data: ${JSON.stringify(progress)}\n\n`);
        };

        try {
          const result = await presentationGenerator.generatePresentation(
            validatedData.content,
            validatedData.guidance,
            validatedData.llmProvider,
            validatedData.model,
            validatedData.apiKey,
            templateBuffer,
            sendProgress
          );

          // Send final result
          res.write(`data: ${JSON.stringify({ 
            type: 'complete', 
            data: {
              slides: result.slides,
              templateMetadata: result.templateMetadata,
              slideCount: result.slides.length
            }
          })}\n\n`);
          
          res.end();
        } catch (error) {
          res.write(`data: ${JSON.stringify({ 
            type: 'error', 
            message: error instanceof Error ? error.message : 'Unknown error'
          })}\n\n`);
          res.end();
        }
      } else {
        // Regular JSON response
        const result = await presentationGenerator.generatePresentation(
          validatedData.content,
          validatedData.guidance,
          validatedData.llmProvider,
          validatedData.model,
          validatedData.apiKey,
          templateBuffer
        );

        // Store presentation in memory with generated files
        const presentation = await storage.createPresentation({
          title: result.slides[0]?.title || 'Untitled Presentation',
          content: validatedData.content,
          guidance: validatedData.guidance,
          llmProvider: validatedData.llmProvider,
          model: validatedData.model,
          slides: result.slides,
          templateMetadata: result.templateMetadata,
          slideCount: result.slides.length
        });

        // Store the generated files in memory for download
        (storage as any).storeGeneratedFiles(presentation.id, {
          pptxBuffer: result.pptxBuffer,
          pdfBuffer: result.pdfBuffer
        });

        res.json({
          presentationId: presentation.id,
          slides: result.slides,
          templateMetadata: result.templateMetadata,
          slideCount: result.slides.length
        });
      }
    } catch (error) {
      console.error('Generation error:', error);
      res.status(400).json({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Download PPTX endpoint
  app.get("/api/download/pptx/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ error: 'Presentation not found' });
      }

      // Get cached generated files
      const files = (storage as any).getGeneratedFiles(req.params.id);
      if (!files) {
        return res.status(404).json({ error: 'Generated files not found. Please regenerate the presentation.' });
      }

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.pptx"`);
      res.send(files.pptxBuffer);
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ error: 'Failed to generate download' });
    }
  });

  // Download PDF endpoint
  app.get("/api/download/pdf/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ error: 'Presentation not found' });
      }

      // Get cached generated files
      const files = (storage as any).getGeneratedFiles(req.params.id);
      if (!files) {
        return res.status(404).json({ error: 'Generated files not found. Please regenerate the presentation.' });
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${presentation.title}.pdf"`);
      res.send(files.pdfBuffer);
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ error: 'Failed to generate download' });
    }
  });

  // Get presentation data
  app.get("/api/presentation/:id", async (req, res) => {
    try {
      const presentation = await storage.getPresentation(req.params.id);
      if (!presentation) {
        return res.status(404).json({ error: 'Presentation not found' });
      }

      res.json(presentation);
    } catch (error) {
      console.error('Fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch presentation' });
    }
  });

  // Modify presentation endpoint for chat
  app.post("/api/modify-presentation", upload.none(), async (req, res) => {
    try {
      const { slides, userRequest, llmProvider, model, apiKey, templateMetadata } = req.body;
      
      if (!slides || !userRequest || !llmProvider || !model || !apiKey) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const parsedSlides = JSON.parse(slides);
      const parsedTemplateMetadata = templateMetadata ? JSON.parse(templateMetadata) : undefined;
      
      // Create LLM service to modify slides
      const llmService = presentationGenerator.createLLMService(llmProvider, apiKey);
      
      const modificationPrompt = `
Current presentation slides:
${JSON.stringify(parsedSlides, null, 2)}

User request: ${userRequest}

Please modify the slides according to the user's request and return a JSON response with:
{
  "slides": [...modified slides array...],
  "explanation": "Brief explanation of what was changed"
}

Keep the same slide structure (id, title, content, layout, order) but modify content as requested.`;

      let modifiedSlides;
      let explanation;
      
      if (llmProvider === 'openai') {
        const response = await (llmService as any).client.chat.completions.create({
          model: model,
          messages: [
            {
              role: "system",
              content: "You are a presentation editor. Modify slides according to user requests and respond with valid JSON only."
            },
            {
              role: "user",
              content: modificationPrompt
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        });
        
        const result = JSON.parse(response.choices[0].message.content || '{}');
        modifiedSlides = result.slides;
        explanation = result.explanation;
      } else if (llmProvider === 'anthropic') {
        const response = await (llmService as any).client.messages.create({
          max_tokens: 4000,
          messages: [{ role: 'user', content: modificationPrompt }],
          model: (llmService as any).DEFAULT_MODEL_STR || model,
          system: "You are a presentation editor. Modify slides according to user requests and respond with valid JSON only."
        });
        
        const textContent = response.content.find((block: any) => block.type === 'text');
        if (!textContent) {
          throw new Error('No text content in response');
        }
        const result = JSON.parse(textContent.text);
        modifiedSlides = result.slides;
        explanation = result.explanation;
      } else if (llmProvider === 'google') {
        const response = await (llmService as any).client.models.generateContent({
          model: model,
          config: {
            systemInstruction: "You are a presentation editor. Modify slides according to user requests and respond with valid JSON only.",
            responseMimeType: "application/json"
          },
          contents: modificationPrompt,
        });
        
        const result = JSON.parse(response.text || '{}');
        modifiedSlides = result.slides;
        explanation = result.explanation;
      }

      res.json({
        slides: modifiedSlides,
        explanation: explanation || "I've updated your presentation as requested!"
      });
    } catch (error) {
      console.error('Modification error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
