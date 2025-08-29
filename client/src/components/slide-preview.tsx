import React from 'react';
import { SlideData, TemplateMetadata } from '@shared/schema';
import { Card } from './ui/card';
import { PDFSlidePreview } from './pdf-slide-preview';
import { ScrollArea } from './ui/scroll-area';

interface SlidePreviewProps {
  slides: SlideData[];
  onSlideClick?: (slide: SlideData) => void;
  templateMetadata?: TemplateMetadata;
}

export const SlidePreview: React.FC<SlidePreviewProps> = ({ slides, onSlideClick, templateMetadata }) => {
  if (slides.length === 0) {
    return (
      <div className="text-center py-12" data-testid="preview-empty">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-muted/50 rounded-full">
            <div className="h-12 w-12 text-muted-foreground">📊</div>
          </div>
        </div>
        <h4 className="text-lg font-medium text-card-foreground mb-2">No Preview Available</h4>
        <p className="text-muted-foreground">
          Fill in the form and generate your presentation to see a preview
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="slides-preview">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-card-foreground">Generated Slides</span>
        <span className="text-sm text-muted-foreground" data-testid="text-slide-count">
          {slides.length} slides
        </span>
      </div>
      
      <ScrollArea className="h-96">
        <div className="grid gap-3">
          {slides.map((slide) => (
            <div key={slide.id} className="space-y-2">
              <PDFSlidePreview 
                slide={slide} 
                templateMetadata={templateMetadata}
                slideNumber={slide.order}
              />
              <div 
                className="cursor-pointer hover:bg-muted/50 p-2 rounded transition-colors"
                onClick={() => onSlideClick?.(slide)}
                data-testid={`slide-preview-${slide.id}`}
              >
                <h5 className="text-sm font-medium text-card-foreground truncate">
                  {slide.title}
                </h5>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  Layout: {slide.layout} • {slide.content.substring(0, 80)}...
                </p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
