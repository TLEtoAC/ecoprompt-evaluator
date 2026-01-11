import React from 'react';
import { FileText, Zap } from 'lucide-react';

const TwoColumnView = ({ data }) => {

  if (!data) return null;

  const { original_prompt, compressed_prompt, original_response, compressed_response } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto mb-8">
      {/* Original Column */}
      <div className="flex flex-col gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-full flex flex-col hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Original Request</h3>
              <p className="text-xs text-slate-400 font-medium">Baseline Performance</p>
            </div>
          </div>

          <div className="mb-8 flex-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Prompt Content</h4>
            <div className="bg-slate-50 p-5 rounded-xl text-sm text-slate-600 whitespace-pre-wrap font-mono leading-relaxed border border-slate-100">
              {original_prompt}
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Model Response</h4>
            <div className="prose prose-sm prose-slate max-w-none text-slate-600 bg-white p-2 rounded-lg">
              {original_response}
            </div>
          </div>
        </div>
      </div>

      {/* Compressed Column */}
      <div className="flex flex-col gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-white rounded-2xl border border-teal-100 shadow-lg shadow-teal-500/5 p-6 h-full flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-gradient-to-b from-teal-400 to-emerald-500" />

          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-teal-50">
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Optimized Request</h3>
              <p className="text-xs text-teal-500 font-medium">Auto-Routed & Compressed</p>
            </div>
          </div>

          {data.router_metadata && (
            <div className="mb-6 bg-gradient-to-br from-teal-50 to-emerald-50/30 border border-teal-100 rounded-xl p-4">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                <span className="text-teal-700 font-bold text-xs flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                  Complexity Analysis
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${data.router_metadata.complexity_level === 'HIGH' ? 'bg-red-50 text-red-600 border-red-100' :
                    data.router_metadata.complexity_level === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                  {data.router_metadata.complexity_level} ({data.router_metadata.complexity_score.toFixed(2)})
                </span>
              </div>

              {/* Inline Scores */}
              {data.router_metadata.analysis_details && (
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div className="bg-white/60 rounded p-1.5 text-center border border-teal-100/50">
                    <div className="text-[9px] text-teal-400 uppercase font-bold">Reason</div>
                    <div className="font-mono text-xs font-bold text-teal-700">{(data.router_metadata.analysis_details.reasoning * 100).toFixed(0)}</div>
                  </div>
                  <div className="bg-white/60 rounded p-1.5 text-center border border-teal-100/50">
                    <div className="text-[9px] text-teal-400 uppercase font-bold">Create</div>
                    <div className="font-mono text-xs font-bold text-teal-700">{(data.router_metadata.analysis_details.creativity_scope * 100).toFixed(0)}</div>
                  </div>
                  <div className="bg-white/60 rounded p-1.5 text-center border border-teal-100/50">
                    <div className="text-[9px] text-teal-400 uppercase font-bold">Domain</div>
                    <div className="font-mono text-xs font-bold text-teal-700">{(data.router_metadata.analysis_details.domain_knowledge * 100).toFixed(0)}</div>
                  </div>
                  <div className="bg-white/60 rounded p-1.5 text-center border border-teal-100/50">
                    <div className="text-[9px] text-teal-400 uppercase font-bold">Context</div>
                    <div className="font-mono text-xs font-bold text-teal-700">{(data.router_metadata.analysis_details.contextual_knowledge * 100).toFixed(0)}</div>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center bg-white/50 rounded-lg p-2 border border-teal-100/50">
                <span className="text-teal-600 text-xs font-bold">Selected Model</span>
                <span className="text-slate-700 font-mono text-xs font-semibold">
                  {data.router_metadata.provider} / {data.router_metadata.selected_model}
                </span>
              </div>
            </div>
          )}

          <div className="mb-8 flex-1">
            <h4 className="text-[10px] font-bold text-teal-500 uppercase tracking-widest mb-3">Compressed Prompt</h4>
            <div className="bg-teal-50/50 p-5 rounded-xl text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed border border-teal-100 group-hover:border-teal-200 transition-colors">
              {compressed_prompt}
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-teal-500 uppercase tracking-widest mb-3">Model Response</h4>
            <div className="prose prose-sm prose-slate max-w-none text-slate-600 bg-white p-2 rounded-lg">
              {compressed_response}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoColumnView;
