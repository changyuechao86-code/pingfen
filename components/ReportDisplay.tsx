import React, { useState, useCallback } from 'react';
import type { AnalysisReport, DimensionAnalysis, OptimizationSuggestion } from '../types';

// Helper to generate and trigger the download of the HTML report
const generateHtmlReport = (report: AnalysisReport): string => {
    const { overall_evaluation, detailed_analysis } = report;

    const getDifficultyClass = (difficulty: '低' | '中' | '高') => {
        if (difficulty === '低') return 'difficulty-low';
        if (difficulty === '中') return 'difficulty-medium';
        return 'difficulty-high';
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#4ade80'; // from-green-400
        if (score >= 60) return '#facc15'; // from-yellow-400
        return '#f87171'; // from-red-400
    };

    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>视频分析报告</title>
    <link href="https://fonts.googleapis.com/css2?family=Exo+2:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-dark: #0a0f1f;
            --panel-bg: rgba(23, 33, 68, 0.7);
            --text-light: #e0e6f0;
            --text-muted: #8899c0;
            --primary: #00f2ff;
        }
        body {
            font-family: 'Exo 2', sans-serif;
            background-color: var(--bg-dark);
            color: var(--text-light);
            line-height: 1.6;
            margin: 0;
            padding: 2rem;
        }
        .container {
            max-width: 960px;
            margin: 0 auto;
        }
        h1, h2, h3, h4, h5 {
            color: var(--primary);
            font-weight: 600;
            text-shadow: 0 0 5px rgba(0, 242, 255, 0.7);
        }
        h1 { font-size: 2.5rem; text-align: center; margin-bottom: 2rem; }
        h2 { font-size: 2rem; border-bottom: 1px solid var(--primary); padding-bottom: 0.5rem; margin-top: 3rem; margin-bottom: 1.5rem; }
        h3 { font-size: 1.5rem; }
        h4 { font-size: 1.2rem; margin-bottom: 0.8rem; }
        h5 { font-size: 1.1rem; }
        p { color: var(--text-muted); margin: 0 0 1rem; }
        strong { color: var(--text-light); }
        ul { padding-left: 20px; margin-top: 0; }
        li { margin-bottom: 0.5rem; color: var(--text-muted); }
        .panel {
            background-color: var(--panel-bg);
            border: 1px solid var(--primary);
            padding: 2rem;
            margin-bottom: 2rem;
            box-shadow: inset 0 0 15px rgba(0, 242, 255, 0.2);
            backdrop-filter: blur(8px);
        }
        .overall-evaluation {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            align-items: center;
        }
        .overall-summary { flex: 2; min-width: 300px; }
        .overall-score-container { flex: 1; min-width: 250px; }
        .score-bar {
            width: 100%;
            background-color: #00000033;
            height: 24px;
            padding: 4px;
            border: 1px solid #334155;
        }
        .score-bar-fill {
            height: 100%;
            transition: width 0.5s ease-in-out;
            box-shadow: inset 0 0 5px rgba(255,255,255,0.4);
        }
        .dimension-card {
            background-color: rgba(23, 33, 68, 0.5);
            border: 1px solid rgba(0, 242, 255, 0.5);
            padding: 1.5rem;
            margin-bottom: 1.5rem;
        }
        .dimension-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
        }
        .dimension-score {
            font-size: 2.5rem;
            font-weight: 700;
        }
        .suggestion-card {
            background-color: rgba(10, 15, 31, 0.8);
            border: 1px solid rgba(0, 242, 255, 0.3);
            padding: 1.5rem;
            margin-top: 1rem;
        }
        .suggestion-header {
            display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;
        }
        .difficulty-badge {
            padding: 0.25rem 0.75rem;
            font-size: 0.75rem;
            font-weight: 600;
            display: inline-block;
            border: 1px solid;
            clip-path: polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0% 100%);
        }
        .difficulty-low { border-color: #06b6d4; color: #a5f3fc; background-color: rgba(6, 182, 212, 0.3); }
        .difficulty-medium { border-color: #f59e0b; color: #fde68a; background-color: rgba(245, 158, 11, 0.3); }
        .difficulty-high { border-color: #ef4444; color: #fecaca; background-color: rgba(239, 68, 68, 0.3); }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎬 视频分析报告</h1>
        
        <div class="panel">
            <h2>总体评估</h2>
            <div class="overall-evaluation">
                <div class="overall-summary">
                    <h3>综合评语</h3>
                    <p>${overall_evaluation.summary}</p>
                </div>
                <div class="overall-score-container">
                     <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.5rem;">
                        <span style="font-size: 1rem; text-transform: uppercase; color: var(--text-muted);">综合评分</span>
                        <span style="font-size: 2rem; font-weight: 700; color: white;">${overall_evaluation.overall_score}</span>
                    </div>
                    <div class="score-bar">
                        <div class="score-bar-fill" style="width: ${overall_evaluation.overall_score}%; background-color: ${getScoreColor(overall_evaluation.overall_score)};"></div>
                    </div>
                </div>
            </div>
        </div>

        <h2>各维度详细分析</h2>
        ${detailed_analysis.map(analysis => `
            <div class="dimension-card">
                <div class="dimension-header">
                    <h3>${analysis.dimension}</h3>
                    ${analysis.is_applicable
                        ? `<span class="dimension-score" style="color: ${getScoreColor(analysis.score)};">${analysis.score}</span>`
                        : `<span style="color: var(--text-muted);">不适用</span>`
                    }
                </div>
                <div>
                    <h4>${analysis.is_applicable ? '发现的问题' : '备注'}</h4>
                    <ul>
                        ${analysis.problems_found.map(problem => `<li>${problem}</li>`).join('')}
                    </ul>
                </div>
                ${analysis.is_applicable && analysis.optimization_suggestions.length > 0 ? `
                <div>
                    <h4>优化建议</h4>
                    ${analysis.optimization_suggestions.map(suggestion => `
                        <div class="suggestion-card">
                            <div class="suggestion-header">
                                <h5 style="margin: 0; color: #a5f3fc;">${suggestion.title}</h5>
                                <span class="difficulty-badge ${getDifficultyClass(suggestion.difficulty)}">${suggestion.difficulty}难度</span>
                            </div>
                            <p><strong>解决方案:</strong> ${suggestion.solution}</p>
                            <p><strong>预期效果:</strong> ${suggestion.effect}</p>
                        </div>
                    `).join('')}
                </div>
                ` : ''}
            </div>
        `).join('')}
    </div>
</body>
</html>
    `;
    return htmlContent.trim();
};

// Helper to generate text report
const generateTxtReport = (report: AnalysisReport): string => {
    const { overall_evaluation, detailed_analysis } = report;
    let content = `视频分析报告\n`;
    content += `========================================\n\n`;
    content += `总体评估\n`;
    content += `--------------------\n`;
    content += `综合评分: ${overall_evaluation.overall_score}\n`;
    content += `综合评语: ${overall_evaluation.summary}\n\n`;

    content += `各维度详细分析\n`;
    content += `========================================\n\n`;

    detailed_analysis.forEach((analysis, index) => {
        content += `${index + 1}. ${analysis.dimension}\n`;
        content += `--------------------\n`;
        if (analysis.is_applicable) {
            content += `评分: ${analysis.score}\n`;
            content += `发现的问题:\n`;
            analysis.problems_found.forEach(p => content += `  - ${p}\n`);
            
            if (analysis.optimization_suggestions.length > 0) {
                content += `\n优化建议:\n`;
                analysis.optimization_suggestions.forEach(s => {
                    content += `  * [${s.difficulty}难度] ${s.title}\n`;
                    content += `    解决方案: ${s.solution}\n`;
                    content += `    预期效果: ${s.effect}\n`;
                    content += `\n`;
                });
            }
        } else {
            content += `状态: 不适用\n`;
            content += `备注:\n`;
            analysis.problems_found.forEach(p => content += `  - ${p}\n`);
        }
        content += `\n\n`;
    });

    return content;
};

const IndexBadge: React.FC<{ index: number }> = ({ index }) => {
    const pentagonPath = 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)';
    return (
        <div 
            className="w-12 h-14 flex-shrink-0 flex items-center justify-center bg-gray-700 text-white font-bold text-2xl" 
            style={{ clipPath: pentagonPath }}
        >
            {index}
        </div>
    );
};

const DifficultyBadge: React.FC<{ difficulty: '低' | '中' | '高' }> = ({ difficulty }) => {
    const styles = {
        '低': 'bg-green-600/90 text-green-100',
        '中': 'bg-yellow-500/90 text-yellow-100',
        '高': 'bg-red-600/90 text-red-100',
    };
    return (
        <span className={`px-2 py-1 text-xs font-semibold ${styles[difficulty]}`}>
            {difficulty}难度
        </span>
    );
};

interface SuggestionItemProps {
    suggestion: OptimizationSuggestion;
    isSelected: boolean;
    onSelect: () => void;
}

const SuggestionItem: React.FC<SuggestionItemProps> = ({ suggestion, isSelected, onSelect }) => {
    const selectedClasses = isSelected 
        ? 'border-cyan-400 bg-blue-900/60 ring-2 ring-cyan-400/50' 
        : 'border-gray-700 bg-gray-800/60 hover:border-gray-500';

    return (
        <div 
            className={`p-4 border rounded-md transition-all cursor-pointer ${selectedClasses}`}
            onClick={onSelect}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
        >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-grow space-y-2">
                    <p className="text-sm">
                        <strong className="text-white/90">方案：</strong>
                        <span className="text-gray-300">{suggestion.solution}</span>
                    </p>
                    <p className="text-sm">
                        <strong className="text-white/90">效果：</strong>
                        <span className="text-gray-300">{suggestion.effect}</span>
                    </p>
                </div>
                <div className="flex-shrink-0 self-end sm:self-center">
                    <DifficultyBadge difficulty={suggestion.difficulty} />
                </div>
            </div>
        </div>
    );
};

interface DimensionAnalysisCardProps {
    analysis: DimensionAnalysis;
    index: number;
    selectedSuggestion: string | undefined;
    onSuggestionSelect: (dimension: string, suggestionTitle: string) => void;
}

const DimensionAnalysisCard: React.FC<DimensionAnalysisCardProps> = ({ analysis, index, selectedSuggestion, onSuggestionSelect }) => {
    const [isOpen, setIsOpen] = useState(true);
    
    return (
         <div className="bg-[#1C2541]/70 border border-gray-700 rounded-lg overflow-hidden backdrop-blur-sm">
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="w-full p-3 flex justify-between items-center transition-colors bg-gray-900/50 hover:bg-gray-900/80"
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-4">
                    <IndexBadge index={index} />
                    <h3 className="text-xl font-bold text-white text-left">{analysis.dimension}</h3>
                </div>
                 <svg xmlns="http://www.w3.org/2000/svg" className={`w-6 h-6 text-cyan-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                 </svg>
            </button>
            
            {isOpen && (
                <div className="p-5 space-y-6 bg-black/20">
                    <div>
                        <h4 className="text-base font-semibold text-cyan-400 mb-2">发现的问题</h4>
                        <ul className="list-disc list-inside space-y-1.5 text-gray-300 text-sm">
                            {analysis.problems_found.map((problem, i) => <li key={i}>{problem}</li>)}
                        </ul>
                    </div>
                    {analysis.is_applicable && analysis.optimization_suggestions.length > 0 && (
                         <div role="radiogroup">
                            <h4 className="text-base font-semibold text-cyan-400 mb-3">优化建议 <span className="text-gray-400 font-normal">(请选择一项)</span></h4>
                             <div className="space-y-3">
                                 {analysis.optimization_suggestions.map((suggestion, i) => (
                                    <SuggestionItem
                                        key={i}
                                        suggestion={suggestion}
                                        isSelected={selectedSuggestion === suggestion.title}
                                        onSelect={() => onSuggestionSelect(analysis.dimension, suggestion.title)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const ScoreBar: React.FC<{ score: number }> = ({ score }) => {
    const getGradient = (s: number) => {
        if (s >= 80) return 'from-green-400 to-cyan-400';
        if (s >= 60) return 'from-yellow-400 to-amber-400';
        return 'from-red-500 to-orange-500';
    };

    return (
        <div className="w-full flex-1">
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold uppercase text-[var(--text-muted)] tracking-wider">综合评分</span>
                <span className="text-2xl font-bold text-white" style={{textShadow: 'var(--glow-primary)'}}>{score}</span>
            </div>
            <div className="w-full bg-black/30 h-6 p-1 border border-blue-800" style={{clipPath: 'polygon(0 0, 100% 0, 100% 100%, 5px 100%, 0 calc(100% - 5px))'}}>
                <div 
                    className={`h-full bg-gradient-to-r ${getGradient(score)} transition-all duration-500`}
                    style={{ width: `${score}%`, boxShadow: 'inset 0 0 5px rgba(255,255,255,0.4)' }}
                ></div>
            </div>
        </div>
    );
};

interface ReportDisplayProps {
    report: AnalysisReport;
    onReset: () => void;
    isPlaceholder?: boolean;
}

export const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, onReset, isPlaceholder = false }) => {
    const { overall_evaluation, detailed_analysis } = report;
    const [selectedSuggestions, setSelectedSuggestions] = useState<Record<string, string>>({});

    const handleSuggestionSelect = (dimension: string, suggestionTitle: string) => {
        setSelectedSuggestions(prev => ({
            ...prev,
            [dimension]: suggestionTitle,
        }));
    };

    const handleDownloadHtml = useCallback(() => {
        const htmlContent = generateHtmlReport(report);
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', '视频分析报告.html');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [report]);

    const handleDownloadTxt = useCallback(() => {
        const txtContent = generateTxtReport(report);
        const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', '视频分析报告.txt');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [report]);

    return (
        <div className="w-full max-w-5xl mx-auto">
            <div className="space-y-12">
                {/* Overall Evaluation */}
                <div className="sci-fi-panel p-8">
                    <h2 className="text-3xl font-bold text-white text-center mb-6" style={{textShadow: 'var(--glow-primary)'}}>总体评估报告</h2>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8">
                        <div className="flex-1 text-left">
                            <h3 className="text-xl font-semibold text-white mb-2">综合评语</h3>
                            <p className="text-base text-[var(--text-muted)] leading-relaxed">{overall_evaluation.summary}</p>
                        </div>
                        <ScoreBar score={overall_evaluation.overall_score} />
                    </div>
                </div>

                {/* Detailed Analysis */}
                 <div>
                    <h2 className="text-3xl font-bold text-white text-center mb-6" style={{textShadow: 'var(--glow-primary)'}}>各维度详细分析</h2>
                    <div className="space-y-6">
                        {detailed_analysis.map((analysis, index) => (
                            <DimensionAnalysisCard 
                                key={analysis.dimension} 
                                analysis={analysis}
                                index={index + 1}
                                selectedSuggestion={selectedSuggestions[analysis.dimension]}
                                onSuggestionSelect={handleSuggestionSelect}
                            />
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="text-center pt-4 flex flex-col md:flex-row justify-center items-center gap-6">
                     <button
                        onClick={handleDownloadHtml}
                        disabled={isPlaceholder}
                        className={`sci-fi-button text-base font-bold uppercase px-8 py-3 bg-blue-900/60 text-cyan-300 border border-cyan-700 hover:bg-cyan-500/30 hover:text-white hover:border-cyan-400 ${isPlaceholder ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        下载分析报告 (.html)
                    </button>
                     <button
                        onClick={handleDownloadTxt}
                        disabled={isPlaceholder}
                        className={`sci-fi-button text-base font-bold uppercase px-8 py-3 bg-blue-900/60 text-cyan-300 border border-cyan-700 hover:bg-cyan-500/30 hover:text-white hover:border-cyan-400 ${isPlaceholder ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        下载分析报告 (.txt)
                    </button>
                    <button
                        onClick={onReset}
                         className={`sci-fi-button text-base font-bold uppercase px-8 py-3 bg-cyan-500 text-white border border-cyan-300 shadow-[var(--glow-primary)]`}
                    >
                        {isPlaceholder ? '开始分析视频' : '分析另一段视频'}
                    </button>
                </div>
            </div>
        </div>
    );
};