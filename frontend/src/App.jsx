import React, { useState } from 'react';
import PromptInput from './components/PromptInput';
import CarbonComparisonBar from './components/CarbonComparisonBar';
import TwoColumnView from './components/TwoColumnView';
import JudgeVerdict from './components/JudgeVerdict';
import DebugPanel from './components/DebugPanel';
import { evaluatePrompt } from './api';
import { Sparkles } from 'lucide-react';

function App() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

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
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2">
          <div className="bg-teal-600 p-2 rounded-lg text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">EcoPrompt Evaluator</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {data && (
          <CarbonComparisonBar 
            original={data.display.carbon_original} 
            compressed={data.display.carbon_compressed} 
          />
        )}

        <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 flex flex-col">
          {!data && !isLoading && (
            <div className="text-center mb-12 mt-12">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
                Optimize Prompts for <span className="text-teal-600">Sustainability</span>
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Evaluate prompt compression efficiency, compare LLM responses, and measure carbon footprint reduction in real-time.
              </p>
            </div>
          )}

          <PromptInput onSubmit={handlePromptSubmit} isLoading={isLoading} />

          {error && (
            <div className="w-full max-w-4xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-center">
              <p className="font-medium">Error: {error}</p>
            </div>
          )}

          {data && (
            <>
              <TwoColumnView data={data.display} />
              <JudgeVerdict judgeData={data.judge} />
              <DebugPanel debugData={data.debug} />
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} EcoPrompt Evaluator. Powered by LLMLingua-2 & EcoLogits.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
