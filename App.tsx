import React, { useState, useEffect } from 'react';
import { UploadStep } from './components/FileUpload';
import { LoadingIndicator } from './components/LoadingIndicator';
import { ReportDisplay } from './components/ReportDisplay';
import { analyzeVideo } from './services/geminiService';
import type { AnalysisSettings, AnalysisReport } from './types';
import { DEFAULT_SETTINGS, ANALYSIS_STEPS, ANALYSIS_DIMENSIONS } from './constants';

type AppStep = 'upload' | 'loading';
type Page = 'home' | 'results';

// Define a placeholder report for the initial view of the results page
const placeholderReport: AnalysisReport = {
  overall_evaluation: {
    overall_score: 0,
    summary: "这里将显示对视频的综合评估和核心总结。请先上传视频进行分析。",
  },
  detailed_analysis: ANALYSIS_DIMENSIONS.map(dim => ({
    dimension: dim,
    score: 0,
    is_applicable: false,
    problems_found: ["请上传视频以生成分析报告。"],
    optimization_suggestions: [],
  })),
};


const App: React.FC = () => {
    const [currentStep, setCurrentStep] = useState<AppStep>('upload');
    const [currentPage, setCurrentPage] = useState<Page>('home');
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loadingStep, setLoadingStep] = useState<string>(ANALYSIS_STEPS[0]);
    const [rawReportText, setRawReportText] = useState<string>('');
    const [analysisProgress, setAnalysisProgress] = useState<number>(0);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        if (currentStep === 'loading') {
            let stepIndex = 0;
            setLoadingStep(ANALYSIS_STEPS[stepIndex]);
            interval = setInterval(() => {
                stepIndex = (stepIndex + 1) % ANALYSIS_STEPS.length;
                setLoadingStep(ANALYSIS_STEPS[stepIndex]);
            }, 2500);
        }
        return () => clearInterval(interval);
    }, [currentStep]);

    const handleFileSelect = async (file: File) => {
        setVideoFile(file);
        setCurrentStep('loading');
        setError(null);
        setRawReportText('');
        setAnalysisProgress(0);

        const analysisSettings: AnalysisSettings = {
            ...DEFAULT_SETTINGS,
            dimensions: ANALYSIS_DIMENSIONS.reduce((acc, dim) => ({ ...acc, [dim]: true }), {}),
        };

        try {
            const resultJsonString = await analyzeVideo(
                file,
                analysisSettings,
                (streamedText) => {
                    setRawReportText(streamedText);
                    // Calculate progress based on how many dimensions have been analyzed in the stream
                    const dimensionCount = (streamedText.match(/"dimension":/g) || []).length;
                    const progress = Math.min(100, Math.round((dimensionCount / ANALYSIS_DIMENSIONS.length) * 100));
                    setAnalysisProgress(progress);
                }
            );

            const report = JSON.parse(resultJsonString) as AnalysisReport;
            setAnalysisReport(report);
            setAnalysisProgress(100); // Ensure it's 100% on completion
            setCurrentPage('results'); // Switch to results page on success
            setCurrentStep('upload'); // Reset step for next time

        } catch (e) {
            console.error("Analysis failed:", e);
            const errorMessage = e instanceof Error ? e.message : "An unknown error occurred during analysis.";
            setError(errorMessage);
            setCurrentStep('upload'); // Go back to upload on error
        }
    };

    const handleReset = () => {
        setCurrentPage('home');
        setCurrentStep('upload');
        setVideoFile(null);
        // Keep analysis report so user can go back
        setError(null);
        setRawReportText('');
        setAnalysisProgress(0);
    };

    const renderHomePage = () => {
        switch (currentStep) {
            case 'upload':
                return <UploadStep onFileSelect={handleFileSelect} error={error} />;
            case 'loading':
                return <LoadingIndicator step={loadingStep} progress={analysisProgress} />;
            default:
                return <div>Invalid state</div>;
        }
    };

    const renderResultsPage = () => {
        const reportToDisplay = analysisReport || placeholderReport;
        return (
            <ReportDisplay 
                report={reportToDisplay} 
                onReset={handleReset} 
                isPlaceholder={!analysisReport}
            />
        );
    };

    const NavButton: React.FC<{ page: Page; label: string }> = ({ page, label }) => {
        const isActive = currentPage === page;
        return (
            <button
                onClick={() => setCurrentPage(page)}
                className={`sci-fi-button px-6 py-2 text-sm uppercase font-semibold transition-all duration-200 border
                    ${isActive 
                        ? 'bg-cyan-500/80 text-white border-cyan-300 shadow-[0_0_15px_rgba(0,242,255,0.5)]' 
                        : 'bg-blue-900/50 text-cyan-300 border-cyan-700 hover:bg-cyan-500/30 hover:text-white hover:border-cyan-400'
                    }
                `}
            >
                {label}
            </button>
        );
    };

    return (
        <div className="min-h-screen flex flex-col items-center p-4 md:p-8 text-[var(--text-light)]">
            <header className="w-full max-w-5xl mx-auto flex flex-col items-center text-center mb-8">
                <div className="w-full flex justify-center mb-6">
                    <div className="p-2 bg-black/30 border border-blue-800 flex space-x-4">
                        <NavButton page="home" label="开始分析" />
                        <NavButton page="results" label="查看报告" />
                    </div>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-wider" style={{textShadow: 'var(--glow-primary)'}}>
                    🎬 AI 视频剪辑分析师
                </h1>
                <p className="mt-4 text-base md:text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
                    {currentPage === 'home' 
                        ? "上传您的视频，让 AI 从专业角度提供深度分析与优化建议。"
                        : "查看详细的分析报告。"}
                </p>
            </header>
            <main className="w-full flex-grow flex flex-col items-center justify-center">
                {currentPage === 'home' ? renderHomePage() : renderResultsPage()}
            </main>
            <footer className="text-center mt-12 text-[var(--text-muted)] text-sm">
                <p>Powered by Google Gemini. Demo by The GDEs.</p>
            </footer>
        </div>
    );
};

export default App;