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
    <div className="max-w-7xl mx-auto mb-8">
      <div className={`rounded-xl border p-6 ${getWinnerColor()} transition-all`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <Gavel className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold uppercase tracking-wide">Judge's Verdict</h3>
            <p className="text-sm opacity-80 font-medium">{getWinnerText()}</p>
          </div>
          <div className="ml-auto flex gap-4">
            <div className="flex flex-col items-end">
              <span className="text-xs uppercase opacity-60 font-bold">Original Score</span>
              <span className="text-2xl font-bold">{score_original}/10</span>
            </div>
            <div className="w-px bg-current opacity-20" />
            <div className="flex flex-col items-end">
              <span className="text-xs uppercase opacity-60 font-bold">Compressed Score</span>
              <span className="text-2xl font-bold">{score_compressed}/10</span>
            </div>
          </div>
        </div>

        <div className="bg-white/50 rounded-lg p-4 backdrop-blur-sm">
          <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider mb-2 opacity-70">
            <AlertCircle className="w-4 h-4" />
            Explanation
          </h4>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">
            {explanation}
          </p>
        </div>
      </div>
    </div>
  );
};

export default JudgeVerdict;
