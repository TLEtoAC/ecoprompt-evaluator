import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

const PromptInput = ({ onSubmit, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-10 group">
      <form onSubmit={handleSubmit} className="relative transition-all duration-300 transform hover:-translate-y-1">
        <div className="relative shadow-xl shadow-teal-500/5 bg-white rounded-2xl overflow-hidden border border-slate-200 group-hover:border-teal-400 group-hover:shadow-teal-500/20 transition-all">
          {/* Decorative Header for Input */}
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Input Prompt</span>
            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px]">Markdown Supported</span>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt to analyze and compress..."
            className="w-full p-5 pr-16 text-lg text-slate-700 bg-white placeholder-slate-400 focus:outline-none resize-none min-h-[140px] font-medium leading-relaxed"
            disabled={isLoading}
          />
          <div className="absolute bottom-4 right-4">
            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className="flex items-center justify-center w-10 h-10 bg-gradient-to-tr from-teal-600 to-emerald-500 text-white rounded-xl shadow-lg shadow-teal-500/30 hover:shadow-teal-500/40 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5 ml-0.5" />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PromptInput;
