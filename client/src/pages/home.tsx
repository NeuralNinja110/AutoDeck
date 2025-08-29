import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { PresentationGenerator } from '@/components/presentation-generator';
import { initializeAnimations } from '@/lib/gsap-animations';
import { Presentation, Brain, Palette, Zap, ShieldCheck, Settings, Clock, Github, Moon, Sun, Sparkles } from 'lucide-react';

export default function Home() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true; // Default to dark mode (GSAP style)
  });

  useEffect(() => {
    // Set initial dark mode state
    document.documentElement.classList.toggle('dark', true);
    setIsDark(true);
    initializeAnimations();
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    document.documentElement.classList.toggle('dark', newIsDark);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Presentation className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">Auto PPT Generator</h1>
              <p className="text-xs text-muted-foreground">Transform text to presentations</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              size="sm" 
              className="hidden sm:flex"
              data-testid="button-github"
            >
              <Github className="h-4 w-4 mr-2" />
              GitHub
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="hero-section text-center mb-12">
          <div className="inline-flex items-center justify-center p-2 bg-primary/10 text-primary rounded-full mb-4">
            <Sparkles className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium">AI-Powered Presentation Generation</span>
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Your Text, Your Style
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent block sm:inline">
              {" "}Auto-Generate
            </span>
            {" "}a Presentation
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Transform bulk text, markdown, or prose into fully formatted PowerPoint presentations that match your chosen template's look and feel—powered by advanced AI.
          </p>
        </section>

        {/* Main Form */}
        <PresentationGenerator />

        {/* Features Section */}
        <section className="mt-16 mb-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Powerful Features</h2>
            <p className="text-lg text-muted-foreground">Everything you need to create professional presentations</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-primary/10 rounded">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">AI-Powered Analysis</h3>
              </div>
              <p className="text-muted-foreground">
                Advanced AI breaks down your content intelligently, creating structured slides with proper flow and hierarchy.
              </p>
            </div>

            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-accent/10 rounded">
                  <Palette className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">Style Preservation</h3>
              </div>
              <p className="text-muted-foreground">
                Automatically extracts and applies colors, fonts, layouts, and images from your uploaded template.
              </p>
            </div>

            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-secondary/10 rounded">
                  <Zap className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">Multiple Formats</h3>
              </div>
              <p className="text-muted-foreground">
                Download your presentation in PowerPoint (.pptx) or PDF format, ready for any platform or device.
              </p>
            </div>

            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-primary/10 rounded">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">Privacy First</h3>
              </div>
              <p className="text-muted-foreground">
                Your API keys and content are never stored or logged. Everything is processed securely and discarded immediately.
              </p>
            </div>

            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-accent/10 rounded">
                  <Settings className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">Flexible Models</h3>
              </div>
              <p className="text-muted-foreground">
                Support for latest AI models including GPT-5, Claude Sonnet 4, and Gemini 2.5 with your own API keys.
              </p>
            </div>

            <div className="feature-card">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-secondary/10 rounded">
                  <Clock className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">Lightning Fast</h3>
              </div>
              <p className="text-muted-foreground">
                Generate professional presentations in seconds, not hours. Perfect for tight deadlines and quick turnarounds.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
