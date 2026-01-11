import React from 'react';
import { Leaf, ArrowRight, TrendingDown } from 'lucide-react';

const CarbonComparisonBar = ({ original, compressed }) => {
  console.log("CarbonComparisonBar props:", { original, compressed });

  if (!original || !compressed) return null;

  const origCarbon = parseFloat(original.carbon_kgco2eq || 0);
  const compCarbon = parseFloat(compressed.carbon_kgco2eq || 0);

  // If both are 0 or NaN, don't show the bar
  if ((!origCarbon && origCarbon !== 0) || (!compCarbon && compCarbon !== 0)) {
    console.warn("Carbon data is invalid or missing:", { origCarbon, compCarbon });
    return null;
  }

  const savings = origCarbon - compCarbon;
  const savingsPercent = origCarbon > 0 ? ((savings / origCarbon) * 100).toFixed(1) : 0;

  return (
    <div className="sticky top-4 z-50 w-full mb-8 px-4 animate-fade-in">
      <div className="max-w-4xl mx-auto bg-white/80 backdrop-blur-xl border border-white/40 shadow-xl shadow-teal-900/5 rounded-2xl overflow-hidden ring-1 ring-black/5">
        <div className="px-6 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-teal-50 p-2 rounded-lg text-teal-600">
                <Leaf className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700">Carbon Footprint</span>
                <span className="text-xs text-slate-400 font-medium">Per Request Analysis</span>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center">
                <span className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mb-0.5">Original</span>
                <span className="font-mono font-semibold text-slate-600">{origCarbon.toFixed(6)}</span>
              </div>

              <div className="text-slate-300">
                <ArrowRight className="w-4 h-4" />
              </div>

              <div className="flex flex-col items-center">
                <span className="text-teal-500 text-[10px] uppercase tracking-wider font-bold mb-0.5">Compressed</span>
                <span className="font-mono font-bold text-teal-600 text-lg">{compCarbon.toFixed(6)}</span>
              </div>

              {savings > 0 && (
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-lg shadow-lg shadow-teal-500/20 ml-2">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span className="font-bold text-sm">{savingsPercent}%</span>
                  <span className="text-xs opacity-80">Reduction</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Progress Bar Visual */}
        <div className="h-1 w-full bg-slate-100 flex">
          <div className="h-full bg-teal-500 transition-all duration-1000" style={{ width: `${100 - savingsPercent}%` }} />
        </div>
      </div>
    </div>
  );
};

export default CarbonComparisonBar;
