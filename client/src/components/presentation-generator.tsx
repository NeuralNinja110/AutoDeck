import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import { FileUpload } from './ui/file-upload';
import { SlidePreview } from './slide-preview';
import { ResultsModal } from './results-modal';
import { PresentationChat } from './presentation-chat';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { createDownloadLink } from '@/lib/file-utils';
import { animateProgress } from '@/lib/gsap-animations';
import { Brain, FileText, Upload, Wand2, Eye, EyeOff, ShieldCheck, MessageCircle } from 'lucide-react';
import type { SlideData, TemplateMetadata, GenerationProgress } from '@shared/schema';

const formSchema = z.object({
  content: z.string().min(1, "Content is required"),
  guidance: z.string().optional(),
  llmProvider: z.enum(["openai", "anthropic", "google"]),
  model: z.string(),
  apiKey: z.string().min(1, "API key is required"),
});

const modelOptions = {
  openai: [
    { value: 'gpt-5', text: 'GPT-5 (Latest)' },
    { value: 'gpt-4-turbo', text: 'GPT-4 Turbo' },
    { value: 'gpt-4', text: 'GPT-4' }
  ],
  anthropic: [
    { value: 'claude-sonnet-4-20250514', text: 'Claude Sonnet 4' },
    { value: 'claude-3-5-sonnet', text: 'Claude 3.5 Sonnet' },
    { value: 'claude-3-opus', text: 'Claude 3 Opus' }
  ],
  google: [
    { value: 'gemini-2-5-pro', text: 'Gemini 2.5 Pro' },
    { value: 'gemini-2-0-flash', text: 'Gemini 2.0 Flash' },
    { value: 'gemini-pro', text: 'Gemini Pro' }
  ]
};

export const PresentationGenerator: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File>();
  const [showApiKey, setShowApiKey] = useState(false);
  const [progress, setProgress] = useState<GenerationProgress>();
  const [generatedSlides, setGeneratedSlides] = useState<SlideData[]>([]);
  const [templateMetadata, setTemplateMetadata] = useState<TemplateMetadata>();
  const [presentationId, setPresentationId] = useState<string>();
  const [showResults, setShowResults] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      guidance: "",
      llmProvider: "openai",
      model: "gpt-5",
      apiKey: "",
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const formData = new FormData();
      formData.append('content', data.content);
      formData.append('guidance', data.guidance || '');
      formData.append('llmProvider', data.llmProvider);
      formData.append('model', data.model);
      formData.append('apiKey', data.apiKey);
      
      if (selectedFile) {
        formData.append('templateFile', selectedFile);
      }

      const response = await fetch('/api/generate-presentation', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Generation failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedSlides(data.slides);
      setTemplateMetadata(data.templateMetadata);
      setPresentationId(data.presentationId);
      setShowResults(true);
      setProgress(undefined);
      
      toast({
        title: "Success!",
        description: "Your presentation has been generated successfully.",
      });
    },
    onError: (error: Error) => {
      setProgress(undefined);
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async ({ type, id }: { type: 'pptx' | 'pdf'; id: string }) => {
      const response = await fetch(`/api/download/${type}/${id}`);
      
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const filename = `presentation.${type}`;
      createDownloadLink(blob, filename);
    },
    onError: (error: Error) => {
      toast({
        title: "Download Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const provider = form.watch("llmProvider");
  const content = form.watch("content");
  const apiKey = form.watch("apiKey");
  const model = form.watch("model");

  useEffect(() => {
    const models = modelOptions[provider];
    if (models.length > 0) {
      form.setValue("model", models[0].value);
    }
  }, [provider, form]);

  // Simulate progress during generation
  useEffect(() => {
    if (generateMutation.isPending) {
      const progressSteps = [
        { percent: 20, text: 'Analyzing content...' },
        { percent: 40, text: 'Processing with AI...' },
        { percent: 60, text: 'Extracting template styles...' },
        { percent: 80, text: 'Generating slides...' },
        { percent: 100, text: 'Finalizing presentation...' }
      ];

      let currentStep = 0;
      const interval = setInterval(() => {
        if (currentStep < progressSteps.length) {
          const step = progressSteps[currentStep];
          setProgress({
            step: 'generation',
            progress: step.percent,
            message: step.text
          });
          currentStep++;
        } else {
          clearInterval(interval);
        }
      }, 800);

      return () => clearInterval(interval);
    }
  }, [generateMutation.isPending]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    if (!selectedFile) {
      toast({
        title: "Template Required",
        description: "Please upload a PowerPoint template to apply styles.",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate(data);
  };

  const handleDownload = (type: 'pptx' | 'pdf') => {
    if (presentationId) {
      downloadMutation.mutate({ type, id: presentationId });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Input Panel */}
      <div className="lg:col-span-3 space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Content Input Card */}
            <Card className="form-card">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Content Input</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paste your text, markdown, or prose</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="Enter your content here... You can paste markdown, long-form text, bullet points, or any content you'd like to convert into a presentation."
                          className="h-64 resize-none"
                          data-testid="textarea-content"
                        />
                      </FormControl>
                      <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>Supports markdown formatting</span>
                        <span data-testid="text-char-count">{content.length} characters</span>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="guidance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Optional: Presentation guidance</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="e.g., 'turn into an investor pitch deck', 'make it technical and detailed'"
                          data-testid="input-guidance"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* LLM Configuration Card */}
            <Card className="form-card">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">AI Configuration</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="llmProvider"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>LLM Provider</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-llm-provider">
                              <SelectValue placeholder="Select provider" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="openai">OpenAI (GPT-4, GPT-5)</SelectItem>
                            <SelectItem value="anthropic">Anthropic (Claude 3.5)</SelectItem>
                            <SelectItem value="google">Google (Gemini 2.0, 2.5)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model Version</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-model">
                              <SelectValue placeholder="Select model" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {modelOptions[provider].map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.text}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Key</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            {...field}
                            type={showApiKey ? "text" : "password"}
                            placeholder="Enter your API key (never stored or logged)"
                            className="pr-12 font-mono"
                            data-testid="input-api-key"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                            onClick={() => setShowApiKey(!showApiKey)}
                            data-testid="button-toggle-api-key"
                          >
                            {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <div className="flex items-center mt-2 text-sm text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 mr-1 text-primary" />
                        <span>Your API key is never stored or logged</span>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Template Upload Card */}
            <Card className="form-card">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Template Upload</h3>
                </div>
              </CardHeader>
              <CardContent>
                <FileUpload
                  onFileSelect={setSelectedFile}
                  selectedFile={selectedFile}
                  onFileRemove={() => setSelectedFile(undefined)}
                />
              </CardContent>
            </Card>

            {/* Generate Button */}
            <div className="flex flex-col items-center space-y-4">
              <Button 
                type="submit"
                size="lg"
                disabled={generateMutation.isPending}
                className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-primary to-accent text-white font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                data-testid="button-generate"
              >
                {generateMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-5 w-5 mr-2" />
                    Generate Presentation
                  </>
                )}
              </Button>
              
              {progress && (
                <div className="w-full max-w-md space-y-2" data-testid="progress-container">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span data-testid="text-progress-message">{progress.message}</span>
                    <span data-testid="text-progress-percent">{progress.progress}%</span>
                  </div>
                  <Progress value={progress.progress} className="h-3" />
                </div>
              )}
            </div>
          </form>
        </Form>
      </div>

      {/* Preview Panel */}
      <div className="lg:col-span-2">
        <Card className="sticky top-24">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Preview</h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <SlidePreview 
              slides={generatedSlides} 
              templateMetadata={templateMetadata}
            />
            {generatedSlides.length > 0 && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowChat(true)}
                  className="w-full"
                  data-testid="button-open-chat"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Modify with AI Chat
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Results Modal */}
      <ResultsModal
        isOpen={showResults}
        onClose={() => setShowResults(false)}
        slides={generatedSlides}
        templateMetadata={templateMetadata}
        presentationId={presentationId}
        onDownloadPptx={() => handleDownload('pptx')}
        onDownloadPdf={() => handleDownload('pdf')}
      />

      {/* Chat Interface */}
      <PresentationChat
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        slides={generatedSlides}
        templateMetadata={templateMetadata}
        onSlidesUpdate={setGeneratedSlides}
        llmProvider={provider}
        model={model}
        apiKey={apiKey}
      />
    </div>
  );
};
