import React, { useState } from 'react';
import PromptInput from './components/PromptInput';
import CarbonComparisonBar from './components/CarbonComparisonBar';
import TwoColumnView from './components/TwoColumnView';
import DetailedComparison from './components/DetailedComparison';
import JudgeVerdict from './components/JudgeVerdict';
import DebugPanel from './components/DebugPanel';
import { evaluatePrompt } from './api';
import DocumentationModal from './components/DocumentationModal';
import AboutModal from './components/AboutModal'; // Import the new modal
import { Sparkles } from 'lucide-react';

function App() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showDocs, setShowDocs] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const handlePromptSubmit = async (prompt) => {
    setIsLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await evaluatePrompt(prompt);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100 flex flex-col font-sans text-slate-900 selection:bg-teal-100 selection:text-teal-900">
      {/* Modals */}
      <DocumentationModal isOpen={showDocs} onClose={() => setShowDocs(false)} />
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-teal-600 to-emerald-500 p-2 rounded-xl text-white shadow-lg shadow-teal-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              EcoPrompt<span className="text-teal-600">Evaluator</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <button
              onClick={() => setShowDocs(true)}
              className="hover:text-teal-600 transition-colors cursor-pointer"
            >
              Documentation
            </button>
            <button
              onClick={() => setShowAbout(true)}
              className="hover:text-teal-600 transition-colors cursor-pointer"
            >
              About
            </button>
            <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-mono text-slate-400">v2.0.0</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-teal-400/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        {data && (
          <CarbonComparisonBar
            original={data.display.carbon_original}
            compressed={data.display.carbon_compressed}
          />
        )}

        <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-12 flex flex-col">
          {!data && !isLoading && (
            <div className="text-center mb-16 mt-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 text-teal-700 text-sm font-medium mb-6 border border-teal-100 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                Powered by LLMLingua-2 & EcoLogits
              </div>
              <h2 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                Sustainable AI <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-500">
                  Starts with Better Prompts
                </span>
              </h2>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
                Reduce token usage, lower latency, and minimize carbon footprint.
                Intelligent prompt compression and routing for the next generation of AI apps.
              </p>
            </div>
          )}

          <PromptInput onSubmit={handlePromptSubmit} isLoading={isLoading} />

          {error && (
            <div className="w-full max-w-4xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-3 animate-fade-in">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {data && (
            <div className="flex flex-col gap-8 animate-slide-up">
              <TwoColumnView data={data.display} />

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2">
                  <DetailedComparison loggingInfo={data.logging_info} />
                </div>
                <div className="xl:col-span-1">
                  <JudgeVerdict judgeData={data.judge} />
                </div>
              </div>

              <DebugPanel debugData={data.debug} />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-400 text-sm">
          <p className="font-medium text-slate-500">&copy; {new Date().getFullYear()} EcoPrompt Evaluator</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-teal-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-teal-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-teal-600 transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
