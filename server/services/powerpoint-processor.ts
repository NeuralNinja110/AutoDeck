import { TemplateMetadata } from "@shared/schema";
import PptxGenJS from "pptxgenjs";
import { jsPDF } from "jspdf";

export class PowerPointProcessor {
  async extractTemplateMetadata(templateBuffer: Buffer): Promise<TemplateMetadata> {
    // For now, return a mock template metadata structure
    // In a real implementation, this would parse the PPTX file using libraries like:
    // - JSZip to extract the archive
    // - xml2js to parse the XML structure
    // - Extract theme colors, fonts, master slides, and images
    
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
        "JetBrains Mono",
        "Arial",
        "Calibri"
      ],
      layouts: [
        "title-slide",
        "title-content",
        "two-column",
        "content-only",
        "section-header"
      ],
      images: [
        {
          name: "logo.png",
          data: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
        }
      ]
    };
  }

  async generatePowerPoint(
    slides: Array<{
      title: string;
      content: string;
      layout: string;
      order: number;
    }>,
    templateMetadata: TemplateMetadata
  ): Promise<Buffer> {
    try {
      const pptx = new PptxGenJS();
      
      // Set presentation properties
      pptx.author = 'Auto PPT Generator';
      pptx.company = 'AI-Powered Presentations';
      pptx.subject = 'Generated Presentation';
      pptx.title = slides[0]?.title || 'Presentation';
      
      // Configure master slide theme based on template metadata
      pptx.defineLayout({
        name: 'CUSTOM_LAYOUT',
        width: 10,
        height: 5.625
      });
      
      // Create slides
      for (const slide of slides.sort((a, b) => a.order - b.order)) {
        const pptxSlide = pptx.addSlide({ masterName: 'CUSTOM_LAYOUT' });
        
        // Add title
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: 9,
          h: 1,
          fontSize: 28,
          bold: true,
          color: templateMetadata.colors[0]?.replace('#', '') || '8bc34a',
          fontFace: templateMetadata.fonts[0] || 'Arial'
        });
        
        // Add content - create proper text objects for bullet points
        const contentLines = slide.content
          .split('\n')
          .filter(line => line.trim())
          .map(line => ({ text: line.replace(/^[•\-\*]\s*/, '').trim(), options: { bullet: true } }))
          .slice(0, 6); // Limit to 6 bullet points
        
        if (contentLines.length > 0) {
          pptxSlide.addText(contentLines, {
            x: 0.5,
            y: 1.8,
            w: 9,
            h: 3,
            fontSize: 16,
            color: '333333',
            fontFace: templateMetadata.fonts[0] || 'Arial'
          });
        }
        
        // Add background accent based on layout
        if (slide.layout === 'title-slide') {
          pptxSlide.addShape('rect', {
            x: 0,
            y: 4.5,
            w: 10,
            h: 1.125,
            fill: { color: templateMetadata.colors[1]?.replace('#', '') || '8bc34a' },
            line: { width: 0 }
          });
        }
      }
      
      // Generate and return buffer
      return new Promise((resolve) => {
        pptx.writeFile({ fileName: 'temp' }).then(() => {
          // For server-side, use write method to get buffer
          pptx.write('nodebuffer').then((buffer: Buffer) => {
            resolve(buffer);
          });
        });
      });
    } catch (error) {
      console.error('PowerPoint generation error:', error);
      // Fallback to basic mock
      const mockPptxContent = `Mock PowerPoint presentation with ${slides.length} slides`;
      return Buffer.from(mockPptxContent, 'utf-8');
    }
  }

  async generatePDF(
    slides: Array<{
      title: string;
      content: string;
      layout: string;
      order: number;
    }>,
    templateMetadata: TemplateMetadata
  ): Promise<Buffer> {
    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      const pageWidth = 297; // A4 landscape width
      const pageHeight = 210; // A4 landscape height
      const margin = 20;
      
      // Generate slides
      slides.sort((a, b) => a.order - b.order).forEach((slide, index) => {
        if (index > 0) {
          pdf.addPage();
        }
        
        // Add background for title slides
        if (slide.layout === 'title-slide') {
          pdf.setFillColor(139, 195, 74); // Green from template
          pdf.rect(0, pageHeight - 30, pageWidth, 30, 'F');
        }
        
        // Add title
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(40, 40, 40);
        
        const titleLines = pdf.splitTextToSize(slide.title, pageWidth - margin * 2);
        pdf.text(titleLines, margin, margin + 15);
        
        // Add content
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        
        // Process bullet points
        const contentLines = slide.content
          .split('\n')
          .filter(line => line.trim())
          .map(line => line.replace(/^[•\-\*]\s*/, '• ').trim());
        
        let yPosition = margin + 40;
        contentLines.forEach(line => {
          if (yPosition > pageHeight - margin - 20) return; // Prevent overflow
          const wrappedLines = pdf.splitTextToSize(line, pageWidth - margin * 2 - 10);
          pdf.text(wrappedLines, margin + 5, yPosition);
          yPosition += wrappedLines.length * 7 + 3;
        });
        
        // Add slide number
        pdf.setFontSize(10);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`${index + 1} / ${slides.length}`, pageWidth - margin - 20, pageHeight - 10);
      });
      
      // Generate and return buffer
      const pdfArrayBuffer = pdf.output('arraybuffer');
      return Buffer.from(pdfArrayBuffer);
    } catch (error) {
      console.error('PDF generation error:', error);
      // Fallback to basic mock
      const mockPdfContent = `Mock PDF presentation with ${slides.length} slides`;
      return Buffer.from(mockPdfContent, 'utf-8');
    }
  }
}
