import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { FileText, FileImage, Info, Download } from 'lucide-react';
import { SlideData, TemplateMetadata } from '@shared/schema';

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  slides: SlideData[];
  templateMetadata?: TemplateMetadata;
  presentationId?: string;
  onDownloadPptx: () => void;
  onDownloadPdf: () => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  isOpen,
  onClose,
  slides,
  templateMetadata,
  presentationId,
  onDownloadPptx,
  onDownloadPdf
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="results-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Presentation Generated Successfully!
          </DialogTitle>
          <p className="text-muted-foreground">Your presentation is ready for download</p>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Full Preview */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-card-foreground">Slide Preview</h4>
            <div className="bg-muted/30 rounded-lg p-4 max-h-96 overflow-y-auto">
              {slides.map((slide) => (
                <Card key={slide.id} className="slide-preview mb-4 last:mb-0">
                  <div className="flex items-start space-x-3 p-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">{slide.order}</span>
                    </div>
                    <div className="flex-1">
                      <h5 className="font-medium text-card-foreground mb-1">{slide.title}</h5>
                      <p className="text-sm text-muted-foreground">
                        {slide.content.substring(0, 100)}...
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Download Options */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-card-foreground">Download Options</h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary/10 rounded">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h5 className="font-medium text-card-foreground">PowerPoint (.pptx)</h5>
                    <p className="text-sm text-muted-foreground">Full presentation with template styles</p>
                  </div>
                </div>
                <Button 
                  onClick={onDownloadPptx}
                  className="px-4 py-2"
                  data-testid="button-download-pptx"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-destructive/10 rounded">
                    <FileImage className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <h5 className="font-medium text-card-foreground">PDF Document</h5>
                    <p className="text-sm text-muted-foreground">Presentation as PDF file</p>
                  </div>
                </div>
                <Button 
                  onClick={onDownloadPdf}
                  variant="destructive"
                  className="px-4 py-2"
                  data-testid="button-download-pdf"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h5 className="font-medium text-card-foreground mb-1">Generation Summary</h5>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p><strong>Slides created:</strong> {slides.length} slides</p>
                      {templateMetadata && (
                        <>
                          <p><strong>Colors extracted:</strong> {templateMetadata.colors.length} colors</p>
                          <p><strong>Fonts applied:</strong> {templateMetadata.fonts.join(', ')}</p>
                        </>
                      )}
                      <p><strong>Layout types:</strong> {templateMetadata?.layouts.length || 0} layouts</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
