import React from 'react';
import { Gavel, Trophy, AlertCircle } from 'lucide-react';

const JudgeVerdict = ({ judgeData }) => {
  if (!judgeData) return null;

  const { winner, explanation, score_original, score_compressed } = judgeData;

  const getWinnerColor = () => {
    if (winner === 'original') return 'bg-blue-50 border-blue-200 text-blue-800';
    if (winner === 'compressed') return 'bg-teal-50 border-teal-200 text-teal-800';
    return 'bg-gray-50 border-gray-200 text-gray-800';
  };

  const getWinnerText = () => {
    if (winner === 'original') return 'Original Prompt Wins';
    if (winner === 'compressed') return 'Compressed Prompt Wins';
    return 'It\'s a Tie';
  };

  return (
    <div className="h-full">
      <div className={`h-full rounded-2xl border p-6 ${getWinnerColor()} transition-all flex flex-col`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-white/80 rounded-xl shadow-sm backdrop-blur-sm">
            <Gavel className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-70">LLM-as-a-Judge</h3>
            <p className="text-lg font-bold">{getWinnerText()}</p>
          </div>
          {winner !== 'equal' && (
            <div className="ml-auto">
              <Trophy className="w-8 h-8 opacity-20" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/50 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20">
            <div className="text-[10px] uppercase font-bold opacity-60 mb-1">Original</div>
            <div className="text-3xl font-bold tracking-tight">{score_original}<span className="text-sm text-gray-400 font-medium">/10</span></div>
          </div>
          <div className="bg-white/50 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20">
            <div className="text-[10px] uppercase font-bold opacity-60 mb-1">Compressed</div>
            <div className="text-3xl font-bold tracking-tight">{score_compressed}<span className="text-sm text-gray-400 font-medium">/10</span></div>
          </div>
        </div>

        <div className="bg-white/60 rounded-xl p-5 backdrop-blur-sm border border-white/30 flex-1">
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-3 opacity-60">
            <AlertCircle className="w-3.5 h-3.5" />
            Verdict Explanation
          </h4>
          <p className="text-sm leading-relaxed opacity-90">
            {explanation}
          </p>
        </div>
      </div>
    </div>
  );
};

export default JudgeVerdict;
