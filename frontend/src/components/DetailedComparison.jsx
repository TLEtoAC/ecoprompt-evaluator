import React from 'react';
import { BarChart3, ArrowRight, TrendingDown, Leaf, Zap, Activity } from 'lucide-react';

const DetailedComparison = ({ loggingInfo }) => {
    if (!loggingInfo) return null;

    const {
        origin_tokens,
        compressed_tokens,
        rate,
        impact_original,
        impact_compressed,
        rating_original,
        rating_compressed,
        savings,
        nemo_output,
        decided_llm,
        compression_verdict
    } = loggingInfo;

    const formatNumber = (num) => {
        if (typeof num === 'number') {
            return num.toFixed(2);
        }
        return num;
    }

    const formatCarbon = (val) => {
        const num = parseFloat(val);
        if (isNaN(num)) return val;
        return num.toExponential(2);
    }

    const diffColor = (orig, comp) => {
        if (typeof orig !== 'number' || typeof comp !== 'number') return 'text-gray-500';
        if (comp < orig) return 'text-green-600';
        if (comp > orig) return 'text-red-600';
        return 'text-gray-500';
    }

    return (
        <div className="h-full">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
                    <BarChart3 className="w-5 h-5 text-teal-600" />
                    <h3 className="font-bold text-slate-700">Detailed Metrics</h3>
                </div>

                <div className="overflow-x-auto flex-1 p-0">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-50/50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold tracking-wider">Metric</th>
                                <th className="px-6 py-4 text-center font-semibold tracking-wider">Original Base</th>
                                <th className="px-6 py-4 text-center font-semibold tracking-wider text-teal-600">Compressed & Routed</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">

                            {/* Tokens */}
                            <tr className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                    <div className="p-1.5 bg-indigo-50 text-indigo-500 rounded-lg">
                                        <Activity className="w-4 h-4" />
                                    </div>
                                    Token Count
                                </td>
                                <td className="px-6 py-4 text-center font-mono text-slate-500">{origin_tokens}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 font-mono font-bold text-xs ring-1 ring-teal-100">
                                        {compressed_tokens}
                                        <ArrowRight className="w-3 h-3 opacity-50" />
                                        {rate.toFixed(1)}x
                                    </span>
                                </td>
                            </tr>

                            {/* Carbon */}
                            <tr className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                    <div className="p-1.5 bg-emerald-50 text-emerald-500 rounded-lg">
                                        <Leaf className="w-4 h-4" />
                                    </div>
                                    Carbon Impact <span className="text-slate-400 font-normal text-xs">(kgCO2eq)</span>
                                </td>
                                <td className="px-6 py-4 text-center font-mono text-slate-500">
                                    {formatCarbon(impact_original?.carbon_kgco2eq)}
                                </td>
                                <td className="px-6 py-4 text-center font-mono text-teal-600 font-medium">
                                    {formatCarbon(impact_compressed?.carbon_kgco2eq)}
                                </td>
                            </tr>

                            {/* Energy */}
                            <tr className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                    <div className="p-1.5 bg-amber-50 text-amber-500 rounded-lg">
                                        <Zap className="w-4 h-4" />
                                    </div>
                                    Energy Usage <span className="text-slate-400 font-normal text-xs">(kWh)</span>
                                </td>
                                <td className="px-6 py-4 text-center font-mono text-slate-500">
                                    {formatCarbon(impact_original?.energy_kwh)}
                                </td>
                                <td className="px-6 py-4 text-center font-mono text-teal-600 font-medium">
                                    {formatCarbon(impact_compressed?.energy_kwh)}
                                </td>
                            </tr>

                            {/* Quality Score */}
                            <tr className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                    <div className="p-1.5 bg-rose-50 text-rose-500 rounded-lg">
                                        <Activity className="w-4 h-4" />
                                    </div>
                                    Quality Score <span className="text-slate-400 font-normal text-xs">(1-10)</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-bold text-slate-700">{rating_original}</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`font-bold ${rating_compressed >= rating_original ? 'text-teal-600' : 'text-amber-500'}`}>
                                        {rating_compressed}
                                    </span>
                                </td>
                            </tr>

                            {/* System Decisions */}
                            <tr className="bg-slate-50/30">
                                <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                    <div className="p-1.5 bg-slate-100 text-slate-500 rounded-lg">
                                        <BarChart3 className="w-4 h-4" />
                                    </div>
                                    System Parameters
                                </td>
                                <td className="px-6 py-4 text-center text-xs text-slate-400">
                                    Gemini 1.5 Flash (Base)
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className="flex flex-col gap-1 items-center">
                                        <div className="text-xs font-bold text-teal-700">{decided_llm}</div>
                                        <div className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-full text-slate-500">{compression_verdict}</div>
                                    </div>
                                </td>
                            </tr>

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DetailedComparison;
