import React from 'react';
import { X, Info, Leaf, Cpu, BarChart3, GitBranch } from 'lucide-react';

const AboutModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-tr from-teal-600 to-emerald-500 p-2.5 rounded-xl text-white shadow-lg shadow-teal-500/20">
                            <Info className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">About the Project</h2>
                            <p className="text-sm text-slate-500">EcoPrompt Evaluator & System Architecture</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto p-8 space-y-8 custom-scrollbar">

                    <div className="prose prose-slate max-w-none">
                        <p className="lead text-lg text-slate-600 leading-relaxed">
                            **EcoPrompt Evaluator** is a cutting-edge framework designed to address the growing environmental impact of Large Language Models (LLMs). By combining intelligent model routing, state-of-the-art prompt compression, and real-time carbon tracking, we enable sustainable AI without compromising performance.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FeatureCard
                            icon={<Leaf className="w-5 h-5 text-emerald-500" />}
                            title="Carbon-Aware Tracking"
                            description="Real-time estimation of energy consumption and CO₂ emissions using CodeCarbon methodology, adapted for inference-time monitoring."
                        />
                        <FeatureCard
                            icon={<Cpu className="w-5 h-5 text-blue-500" />}
                            title="Intelligent Compression"
                            description="Utilizes LLMLingua-2 to distill prompts to their semantic core, reducing token usage by up to 5x while maintaining task accuracy."
                        />
                        <FeatureCard
                            icon={<GitBranch className="w-5 h-5 text-purple-500" />}
                            title="Dynamic Routing"
                            description="Automatically analyzes prompt complexity to route queries to the most efficient model (TinyLlama vs. Gemini), avoiding overkill compute."
                        />
                        <FeatureCard
                            icon={<BarChart3 className="w-5 h-5 text-amber-500" />}
                            title="Automated Evaluation"
                            description="Leverages 'LLM-as-a-Judge' (e.g., GPT-4/Gemini) to benchmark the quality of compressed vs. original outputs, ensuring reliability."
                        />
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Why This Matters</h3>
                        <div className="space-y-4 text-sm text-slate-600">
                            <p>
                                The training and deployment of modern LLMs consume vast amounts of energy. A single training run can emit as much carbon as five cars do in their lifetimes. However, inference cost—the energy used every time a user prompts a model—scales linearly with usage and is often overlooked.
                            </p>
                            <p>
                                Our system proves that **"Brevity is the soul of sustainability."** By compressing prompts and selecting right-sized models, we can significantly reduce the computational load and carbon footprint of AI applications at scale.
                            </p>
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="text-xs text-slate-400 font-mono">
                            Designed & Developed for the Advanced Agentic Coding Project
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all hover:border-teal-100 group">
        <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-white border border-transparent group-hover:border-slate-100 transition-colors">
                {icon}
            </div>
            <h3 className="font-bold text-slate-800">{title}</h3>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed">
            {description}
        </p>
    </div>
);

export default AboutModal;
