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
    <div className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm mb-8 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-teal-700 font-semibold">
            <Leaf className="w-5 h-5" />
            <span>Carbon Impact Analysis</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm">
            <div className="flex flex-col items-center">
              <span className="text-gray-500 text-xs uppercase tracking-wider">Original</span>
              <span className="font-medium">{origCarbon.toFixed(6)} kgCO2eq</span>
            </div>
            
            <ArrowRight className="w-4 h-4 text-gray-400" />
            
            <div className="flex flex-col items-center">
              <span className="text-gray-500 text-xs uppercase tracking-wider">Compressed</span>
              <span className="font-medium text-teal-600">{compCarbon.toFixed(6)} kgCO2eq</span>
            </div>

            {savings > 0 && (
              <div className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full border border-teal-100 ml-2">
                <TrendingDown className="w-4 h-4" />
                <span className="font-bold">{savingsPercent}% Reduction</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarbonComparisonBar;
