import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle, X } from 'lucide-react';
import { Button } from './button';
import { validatePowerPointFile, formatFileSize } from '@/lib/file-utils';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile?: File;
  onFileRemove: () => void;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  selectedFile,
  onFileRemove,
  className
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && validatePowerPointFile(file)) {
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint.template.macroEnabled.12': ['.potx']
    },
    maxFiles: 1,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    onDropAccepted: () => setIsDragOver(false),
    onDropRejected: () => setIsDragOver(false)
  });

  if (selectedFile) {
    return (
      <div className={cn("file-upload-zone rounded-lg p-6 text-center", className)}>
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </div>
          <div>
            <h4 className="text-lg font-medium text-card-foreground">Template Uploaded</h4>
            <p className="text-muted-foreground">{selectedFile.name}</p>
            <p className="text-sm text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onFileRemove}
              className="text-primary hover:underline mt-2"
            >
              Change template
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "file-upload-zone rounded-lg p-8 text-center cursor-pointer transition-all duration-300",
        isDragOver && "dragover",
        className
      )}
      data-testid="file-upload-zone"
    >
      <input {...getInputProps()} data-testid="file-input" />
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-full">
            <Upload className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div>
          <h4 className="text-lg font-medium text-card-foreground mb-2">Upload PowerPoint Template</h4>
          <p className="text-muted-foreground">
            Drag and drop your .pptx or .potx file here, or click to browse
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Max file size: 50MB
          </p>
        </div>
        <Button
          type="button"
          onClick={open}
          className="px-6 py-2"
          data-testid="button-choose-file"
        >
          Choose File
        </Button>
      </div>
    </div>
  );
};
