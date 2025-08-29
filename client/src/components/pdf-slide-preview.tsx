import React from 'react';
import { SlideData, TemplateMetadata } from '@shared/schema';
import { Card } from './ui/card';

interface PDFSlidePreviewProps {
  slide: SlideData;
  templateMetadata?: TemplateMetadata;
  slideNumber: number;
}

export const PDFSlidePreview: React.FC<PDFSlidePreviewProps> = ({ 
  slide, 
  templateMetadata, 
  slideNumber 
}) => {
  const colors = templateMetadata?.colors || ['#8bc34a', '#689f38', '#333333'];
  const fonts = templateMetadata?.fonts || ['Arial', 'Helvetica'];

  const getLayoutStyle = () => {
    switch (slide.layout) {
      case 'title-slide':
        return 'bg-gradient-to-br from-primary/10 to-accent/5';
      case 'section-header':
        return 'bg-gradient-to-r from-primary/5 to-transparent';
      case 'two-column':
        return 'bg-card';
      case 'image-content':
        return 'bg-gradient-to-t from-muted/30 to-transparent';
      default:
        return 'bg-card';
    }
  };

  const renderSlideContent = () => {
    const contentLines = slide.content
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^[•\-\*]\s*/, '').trim());

    switch (slide.layout) {
      case 'title-slide':
        return (
          <div className="flex flex-col justify-center items-center h-full text-center">
            <h1 
              className="text-2xl font-bold mb-4" 
              style={{ color: colors[0], fontFamily: fonts[0] }}
            >
              {slide.title}
            </h1>
            <div className="text-sm opacity-75 max-w-[80%]">
              {contentLines.slice(0, 3).map((line, i) => (
                <p key={i} className="mb-1">{line}</p>
              ))}
            </div>
          </div>
        );

      case 'two-column':
        const midPoint = Math.ceil(contentLines.length / 2);
        const leftColumn = contentLines.slice(0, midPoint);
        const rightColumn = contentLines.slice(midPoint);
        
        return (
          <div className="h-full flex flex-col">
            <h2 
              className="text-lg font-semibold mb-3 px-3 pt-3" 
              style={{ color: colors[0], fontFamily: fonts[0] }}
            >
              {slide.title}
            </h2>
            <div className="flex-1 flex gap-4 px-3 pb-3">
              <div className="flex-1">
                {leftColumn.map((line, i) => (
                  <div key={i} className="flex items-start gap-1 mb-1">
                    <span className="text-xs mt-1" style={{ color: colors[1] }}>•</span>
                    <span className="text-xs">{line}</span>
                  </div>
                ))}
              </div>
              <div className="flex-1">
                {rightColumn.map((line, i) => (
                  <div key={i} className="flex items-start gap-1 mb-1">
                    <span className="text-xs mt-1" style={{ color: colors[1] }}>•</span>
                    <span className="text-xs">{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'section-header':
        return (
          <div className="flex items-center h-full px-4">
            <div className="w-full">
              <h2 
                className="text-xl font-bold mb-2" 
                style={{ color: colors[0], fontFamily: fonts[0] }}
              >
                {slide.title}
              </h2>
              <div className="w-full h-1 rounded" style={{ backgroundColor: colors[1] }}></div>
              {contentLines.length > 0 && (
                <p className="text-sm mt-2 opacity-75">{contentLines[0]}</p>
              )}
            </div>
          </div>
        );

      case 'image-content':
        return (
          <div className="h-full flex">
            <div className="w-1/3 bg-muted/20 flex items-center justify-center rounded-l">
              <div className="text-center opacity-50">
                <div className="w-12 h-12 bg-primary/20 rounded mb-2 mx-auto"></div>
                <span className="text-xs">Image</span>
              </div>
            </div>
            <div className="w-2/3 p-3">
              <h2 
                className="text-lg font-semibold mb-2" 
                style={{ color: colors[0], fontFamily: fonts[0] }}
              >
                {slide.title}
              </h2>
              {contentLines.slice(0, 4).map((line, i) => (
                <div key={i} className="flex items-start gap-1 mb-1">
                  <span className="text-xs mt-1" style={{ color: colors[1] }}>•</span>
                  <span className="text-xs">{line}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default: // content-only, bullet-points
        return (
          <div className="h-full flex flex-col p-3">
            <h2 
              className="text-lg font-semibold mb-3" 
              style={{ color: colors[0], fontFamily: fonts[0] }}
            >
              {slide.title}
            </h2>
            <div className="flex-1">
              {contentLines.slice(0, 5).map((line, i) => (
                <div key={i} className="flex items-start gap-1 mb-1">
                  <span className="text-xs mt-1" style={{ color: colors[1] }}>•</span>
                  <span className="text-xs">{line}</span>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <Card className={`aspect-video relative overflow-hidden border-2 ${getLayoutStyle()}`}>
      {/* Slide Number */}
      <div className="absolute top-2 right-2 bg-black/20 text-white text-xs px-2 py-1 rounded">
        {slideNumber}
      </div>
      
      {/* Layout indicator */}
      <div className="absolute top-2 left-2 bg-primary/20 text-primary text-xs px-2 py-1 rounded">
        {slide.layout}
      </div>

      {/* Slide Content */}
      <div className="h-full">
        {renderSlideContent()}
      </div>
    </Card>
  );
};