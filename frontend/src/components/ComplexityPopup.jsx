import React from 'react';
import { X, Activity, Brain, Lightbulb, BookOpen, Layers, AlertCircle } from 'lucide-react';

const ComplexityPopup = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  const { analysis_details, complexity_score, complexity_level } = data;

  // Helper to format score as percentage
  const toPercent = (val) => `${(val * 100).toFixed(1)}%`;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              complexity_level === 'HIGH' ? 'bg-red-100 text-red-600' :
              complexity_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-600' :
              'bg-green-100 text-green-600'
            }`}>
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Complexity Analysis</h2>
              <p className="text-sm text-gray-500">NVIDIA Nemocurator Assessment</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Main Score */}
          <div className="bg-gray-50 rounded-xl p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Overall Complexity</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-bold text-gray-900">{complexity_score.toFixed(4)}</span>
                <span className={`text-sm font-bold px-2 py-0.5 rounded ${
                  complexity_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                  complexity_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {complexity_level}
                </span>
              </div>
            </div>
            <div className="h-16 w-16 rounded-full border-4 border-gray-200 flex items-center justify-center relative">
               <div className={`absolute inset-0 rounded-full border-4 border-t-transparent ${
                  complexity_level === 'HIGH' ? 'border-red-500' :
                  complexity_level === 'MEDIUM' ? 'border-yellow-500' :
                  'border-green-500'
               }`} style={{ transform: `rotate(${complexity_score * 360}deg)` }} />
               <span className="text-xs font-bold">{toPercent(complexity_score)}</span>
            </div>
          </div>

          {/* Detailed Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MetricCard 
              icon={<Brain className="w-5 h-5 text-purple-500" />}
              label="Reasoning"
              value={analysis_details?.reasoning || 0}
              desc="Logic & deduction required"
            />
            <MetricCard 
              icon={<Lightbulb className="w-5 h-5 text-amber-500" />}
              label="Creativity"
              value={analysis_details?.creativity_scope || 0}
              desc="Novelty & imagination"
            />
            <MetricCard 
              icon={<BookOpen className="w-5 h-5 text-blue-500" />}
              label="Domain Knowledge"
              value={analysis_details?.domain_knowledge || 0}
              desc="Specialized expertise"
            />
            <MetricCard 
              icon={<Layers className="w-5 h-5 text-indigo-500" />}
              label="Contextual Knowledge"
              value={analysis_details?.contextual_knowledge || 0}
              desc="Context awareness"
            />
             <MetricCard 
              icon={<AlertCircle className="w-5 h-5 text-orange-500" />}
              label="Constraints"
              value={analysis_details?.constraint_ct || 0}
              desc="Specific limitations"
            />
          </div>

          {/* Task Type */}
          <div className="border border-gray-200 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Detected Task Types</h3>
            <div className="flex flex-wrap gap-2">
              {analysis_details?.task_type_1?.map((type, idx) => (
                <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium border border-gray-200">
                  {type}
                </span>
              ))}
              {analysis_details?.task_type_2?.map((type, idx) => (
                 type !== "NA" && (
                  <span key={`sec-${idx}`} className="px-3 py-1 bg-gray-50 text-gray-500 rounded-full text-sm border border-gray-100">
                    {type}
                  </span>
                 )
              ))}
              {(!analysis_details?.task_type_1 || analysis_details.task_type_1.length === 0) && (
                <span className="text-sm text-gray-400 italic">No specific task type detected</span>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, desc }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-2">
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-semibold text-gray-700">{label}</span>
      </div>
      <span className="text-sm font-bold text-gray-900">{(value * 100).toFixed(1)}%</span>
    </div>
    <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2">
      <div 
        className="bg-gray-900 h-1.5 rounded-full transition-all duration-500" 
        style={{ width: `${value * 100}%` }}
      />
    </div>
    <p className="text-xs text-gray-400">{desc}</p>
  </div>
);

export default ComplexityPopup;
