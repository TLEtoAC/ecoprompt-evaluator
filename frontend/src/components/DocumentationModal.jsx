import React from 'react';
import { X, BookOpen, FileText, Link as LinkIcon, ExternalLink } from 'lucide-react';

const DocumentationModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const papers = [
        {
            title: "Scaling Laws for Autoregressive Generative Modeling",
            authors: "Kaplan et al., 2020",
            summary: "Establishes empirical scaling laws showing that model loss decreases predictably as a power-law function of model size, dataset size, and compute. It introduces the notion of reducible vs. irreducible loss.",
            alignment: [
                "Provides theoretical justification for LLM routing: smaller models are sufficient when reducible loss is low.",
                "Supports compute-optimal model selection based on prompt complexity.",
                "Frames prompt compression as reducing information content."
            ]
        },
        {
            title: "FrugalGPT",
            authors: "Chen et al., 2023",
            summary: "Proposes an LLM cascade framework that dynamically routes queries across multiple LLMs of different cost/quality tiers using prompt adaptation and selective escalation.",
            alignment: [
                "Direct precursor to our LLM routing layer (easy → medium → hard models).",
                "Validates adaptive model selection per query.",
                "Extended by our system adding prompt compression + carbon tracking."
            ]
        },
        {
            title: "How to Estimate Carbon Footprint When Training Deep Learning Models",
            authors: "Bouza et al., 2023",
            summary: "Surveys tools methodologies (e.g., CodeCarbon, Green Algorithms) for estimating energy use and CO₂ emissions in deep learning.",
            alignment: [
                "Provides methodological backbone for carbon-aware inference tracking.",
                "Justifies choice of CodeCarbon-style instrumentation.",
                "Positions work as extending carbon accounting to inference-time."
            ]
        },
        {
            title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
            authors: "Zheng et al., 2023",
            summary: "Shows that strong LLMs (e.g., GPT-4) can reliably act as automated judges for evaluating other LLM outputs, achieving >80% agreement with human judgments.",
            alignment: [
                "Enables automated evaluation of routing + compression decisions.",
                "Allows comparison of outputs without costly human evaluation.",
                "Supports benchmarking phase across reasoning and summarization."
            ]
        },
        {
            title: "LLMLingua-2: Data Distillation for Efficient and Faithful Prompt Compression",
            authors: "Pan et al., 2024",
            summary: "Introduces a task-agnostic, extractive prompt compression method using data distilled from large LLMs, framing compression as token classification.",
            alignment: [
                "Forms the core of our prompt compression stage.",
                "Enables routing decisions on compressed prompts.",
                "Supports claim of meaning-preserving compression."
            ]
        },
        {
            title: "Towards Sustainable NLP: Benchmarking Inference Energy in LLMs",
            authors: "Poddar et al., 2024",
            summary: "Systematically benchmarks inference-time energy consumption across models, tasks, prompt lengths, and output sizes.",
            alignment: [
                "Empirically validates that prompt compression reduces inference energy.",
                "Justifies routing simpler prompts to smaller models.",
                "Provides metrics reusable in evaluation."
            ]
        }
    ];

    const references = [
        "[1] P. J. Maliakel, S. Ilager, and I. Brandic, \"Investigating Energy Efficiency and Performance Trade-offs in LLM Inference Across Tasks and DVFS Settings,\" arXiv preprint arXiv:2501.08219, Sep. 2025.",
        "[2] Y. Du et al., \"Context Length Alone Hurts LLM Performance Despite Perfect Retrieval,\" pp. 23281–23298.",
        "[3] T. Munkhbat et al., \"Self-Training Elicits Concise Reasoning in Large Language Models,\" arXiv preprint arXiv:2502.20122, Jun. 2025.",
        "[4] G. Adams et al., \"From Sparse to Dense: GPT-4 Summarization with Chain of Density Prompting,\" arXiv preprint arXiv:2309.04269, Sep. 2023.",
        "[5] S. Poddar et al., \"Brevity is the soul of sustainability: Characterizing LLM response lengths,\" arXiv preprint arXiv:2506.08686, Jun. 2025.",
        "[6] H. Jiang et al., \"LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression,\" vol. 1, pp. 1658–1677. [Online]. Available: https://cohere.com/rerank",
        "[7] B. Fu and D. Feng, \"GPTCache: An Open-Source Semantic Cache for LLM Applications Enabling Faster Answers and Cost Savings,\" pp. 212–218, 2023. [Online]. Available: https://openai.com/chatgpt",
        "[8] T. Henighan et al., \"Scaling Laws for Autoregressive Generative Modeling,\" arXiv preprint arXiv:2010.14701, Nov. 2020.",
        "[9] L. Bouza, A. Bugeau, and L. Lannelongue, \"How to estimate carbon footprint when training deep learning models? A guide and review,\" Environmental Research Communications, vol. 11, no. 115, Nov. 2023.",
        "[10] M. Jay et al., \"An experimental comparison of software-based power meters: focus on CPU and GPU,\" HAL preprint hal-04030223v2. [Online]. Available: https://inria.hal.science/hal-04030223v2",
        "[11] Y. Long, I. Chakraborty, G. Srinivasan, and K. Roy, \"Complexity-aware adaptive training and inference for edge-cloud distributed ai systems,\" in Proceedings - International Conference on Distributed Computing Systems, vol. 2021-July, Jul. 2021, pp. 573–583.",
        "[12] L. Chen, M. Zaharia, and J. Zou, \"FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance,\" arXiv preprint arXiv:2305.05176, May 2023.",
        "[13] S. Poddar et al., \"Towards Sustainable NLP: Insights from Benchmarking Inference Energy in Large Language Models.\"",
        "[14] S. Bian, T. Yu, S. Venkataraman, and Y. Park, \"Scaling Laws Meet Model Architecture: Toward Inference-Efficient LLMs,\" arXiv preprint arXiv:2510.18245, Oct. 2025.",
        "[15] S. Samsi et al., \"From Words to Watts: Benchmarking the Energy Costs of Large Language Model Inference,\" arXiv preprint arXiv:2310.03003, Oct. 2023.",
        "[16] X. Zhang et al., \"Why Prompt Design Matters and Works: A Complexity Analysis of Prompt Search Space in LLMs,\" arXiv preprint arXiv:2503.10084, Jun. 2025.",
        "[17] M. Cherukuri, \"Cost, Complexity, and Efficacy of Prompt Engineering Techniques for Large Language Models.\" [Online]. Available: https://www.thewordfinder.com/random-sentence-generator/",
        "[18] L. Zheng et al., \"Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena,\" arXiv preprint arXiv:2306.05685, Dec. 2023.",
        "[19] R. Desislavov, F. Martínez-Plumed, and J. Hernández-Orallo, \"Trends in AI inference energy consumption: Beyond the performance-vs-parameter laws of deep learning,\" Sustainable Computing: Informatics and Systems, vol. 38, Apr. 2023.",
        "[20] S. Rincé and A. Banse, \"EcoLogits: Evaluating the Environmental Impacts of Generative AI,\" Journal of Open Source Software, vol. 10, no. 111, p. 7471, Jul. 2025.",
        "[21] Z. Pan et al., \"LLMLingua-2: Data Distillation for Efficient and Faithful Task-Agnostic Prompt Compression,\" pp. 963–981. [Online]. Available: https://aka.ms/LLMLingua-2",
        "[22] A. S. Luccioni and S. Viguier, \"Estimating the Carbon Footprint of BLOOM, a 176B Parameter Language Model,\" Journal of Machine Learning Research, vol. 24, pp. 1–15, 2023.",
        "[23] R. Yan and M. Ma, \"Decarbonization analysis on residential end uses in the emerging economies.\"",
        "[24] Y. Li, N. Zhou, and Z. Zhang, \"Carbon reduction analysis of power system based on carbon emission flow theory: a case study of Shenzhen power grid,\" Discover Applied Sciences, vol. 7, no. 8, Aug. 2025.",
        "[25] B. Li, Y. Jiang, V. Gadepally, and D. Tiwari, \"Toward Sustainable GenAI using Generation Directives for Carbon-Friendly Large Language Model Inference,\" arXiv preprint arXiv:2403.12900, Mar. 2024.",
        "[26] L. Jiang and F. Chen, \"CarbonScaling: Extending Neural Scaling Laws for Carbon Footprint in Large Language Models,\" arXiv preprint arXiv:2508.06524, Aug. 2025.",
        "[27] H. Jiang et al., \"LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models,\" pp. 13358–13376. [Online]. Available: https://aka.ms/LLMLingua",
        "[28] E. Strubell, A. Ganesh, and A. Mccallum, \"Energy and Policy Considerations for Deep Learning in NLP,\" pp. 3645–3650.",
        "[29] L. Rigutini et al., \"Performance, Energy Consumption and Costs: A Comparative Analysis of Automatic Text Classification Approaches in the Legal Domain,\" International Journal on Natural Language Computing, vol. 13, no. 1, 2024.",
        "[30] L. Lannelongue, J. Grealey, and M. Inouye, \"Green Algorithms: Quantifying the Carbon Footprint of Computation,\" Advanced Science, vol. 8, no. 12, Jun. 2021."
    ];

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="bg-teal-50 p-2.5 rounded-xl text-teal-600">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Documentation</h2>
                            <p className="text-sm text-slate-500">Literature Review & References</p>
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
                <div className="overflow-y-auto p-6 md:p-8 space-y-10 custom-scrollbar">

                    <section>
                        <div className="flex items-center gap-2 mb-6">
                            <FileText className="w-5 h-5 text-teal-600" />
                            <h3 className="text-lg font-bold text-slate-800">Key Research Foundations</h3>
                        </div>

                        <div className="grid gap-6">
                            {papers.map((paper, idx) => (
                                <div key={idx} className="bg-slate-50 rounded-xl p-5 border border-slate-100 hover:border-teal-200 hover:shadow-sm transition-all">
                                    <div className="flex justify-between items-start mb-3">
                                        <h4 className="font-bold text-slate-800 text-lg leading-tight">{paper.title}</h4>
                                        <span className="text-xs font-semibold px-2 py-1 bg-white text-slate-500 rounded border border-slate-200 whitespace-nowrap ml-4">
                                            {paper.authors}
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Summary</h5>
                                            <p className="text-sm text-slate-600 leading-relaxed">
                                                {paper.summary}
                                            </p>
                                        </div>

                                        <div>
                                            <h5 className="text-xs font-bold text-teal-600 uppercase tracking-wider mb-1">Alignment with Our Approach</h5>
                                            <ul className="space-y-1">
                                                {paper.alignment.map((item, i) => (
                                                    <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                                                        <span className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-1.5 shrink-0" />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="border-t border-slate-100" />

                    <section>
                        <div className="flex items-center gap-2 mb-6">
                            <LinkIcon className="w-5 h-5 text-teal-600" />
                            <h3 className="text-lg font-bold text-slate-800">References</h3>
                        </div>

                        <div className="grid gap-2 bg-slate-50 p-6 rounded-xl border border-slate-100 text-sm text-slate-600 font-mono">
                            {references.map((ref, idx) => (
                                <div key={idx} className="pl-4 -indent-4 break-words">
                                    {ref}
                                </div>
                            ))}
                        </div>
                    </section>

                </div>
            </div>
        </div>
    );
};

export default DocumentationModal;
