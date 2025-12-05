import React from 'react';
import { FileText, Zap } from 'lucide-react';

const TwoColumnView = ({ data }) => {

  if (!data) return null;

  const { original_prompt, compressed_prompt, original_response, compressed_response } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto mb-8">
      {/* Original Column */}
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm h-full">
          <div className="flex items-center gap-2 mb-4 text-gray-700 font-semibold border-b border-gray-100 pb-2">
            <FileText className="w-5 h-5" />
            <h3>Original Request</h3>
          </div>
          
          <div className="mb-6">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Prompt</h4>
            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-800 whitespace-pre-wrap font-mono">
              {original_prompt}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Response</h4>
            <div className="prose prose-sm max-w-none text-gray-600">
              {original_response}
            </div>
          </div>
        </div>
      </div>

      {/* Compressed Column */}
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-xl border border-teal-100 p-6 shadow-sm h-full relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1 h-full bg-teal-500" />
          
          <div className="flex items-center gap-2 mb-4 text-teal-700 font-semibold border-b border-teal-50 pb-2">
            <Zap className="w-5 h-5" />
            <h3>Compressed Request (Auto-Routed)</h3>
          </div>

          {data.router_metadata && (
            <div className="mb-4 bg-teal-50 border border-teal-100 rounded-lg p-3 text-xs">
              <div className="flex justify-between items-center mb-2">
                <span className="text-teal-600 font-medium">Complexity:</span>
                <span className={`font-bold px-2 py-0.5 rounded ${
                  data.router_metadata.complexity_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                  data.router_metadata.complexity_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {data.router_metadata.complexity_level} ({data.router_metadata.complexity_score.toFixed(2)})
                </span>
              </div>
              
              {/* Inline Scores */}
              {data.router_metadata.analysis_details && (
                <div className="grid grid-cols-2 gap-2 mb-3 bg-white/50 p-2 rounded border border-teal-100">
                   <div className="flex justify-between">
                     <span className="text-gray-500">Reasoning</span>
                     <span className="font-mono font-bold">{(data.router_metadata.analysis_details.reasoning * 100).toFixed(0)}%</span>
                   </div>
                   <div className="flex justify-between">
                     <span className="text-gray-500">Creativity</span>
                     <span className="font-mono font-bold">{(data.router_metadata.analysis_details.creativity_scope * 100).toFixed(0)}%</span>
                   </div>
                   <div className="flex justify-between">
                     <span className="text-gray-500">Domain</span>
                     <span className="font-mono font-bold">{(data.router_metadata.analysis_details.domain_knowledge * 100).toFixed(0)}%</span>
                   </div>
                   <div className="flex justify-between">
                     <span className="text-gray-500">Context</span>
                     <span className="font-mono font-bold">{(data.router_metadata.analysis_details.contextual_knowledge * 100).toFixed(0)}%</span>
                   </div>
                   <div className="flex justify-between col-span-2 border-t border-teal-100 pt-1 mt-1">
                     <span className="text-gray-500">Constraints</span>
                     <span className="font-mono font-bold">{(data.router_metadata.analysis_details.constraint_ct * 100).toFixed(0)}%</span>
                   </div>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="text-teal-600 font-medium">Model:</span>
                <span className="text-gray-700 font-mono">
                  {data.router_metadata.provider} / {data.router_metadata.selected_model}
                </span>
              </div>
            </div>
          )}
          
          <div className="mb-6">
            <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">Prompt</h4>
            <div className="bg-teal-50/50 p-4 rounded-lg text-sm text-gray-800 whitespace-pre-wrap font-mono border border-teal-100">
              {compressed_prompt}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">Response</h4>
            <div className="prose prose-sm max-w-none text-gray-600">
              {compressed_response}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoColumnView;
