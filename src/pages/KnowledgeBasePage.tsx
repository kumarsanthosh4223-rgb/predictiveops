import { useState, useRef } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Upload, PlayCircle, CheckCircle2, FileSpreadsheet, Loader2, Database, Brain, Sparkles, AlertTriangle, Calendar } from "lucide-react";
import { toast } from "sonner";
import { api } from "../lib/api";
import type { FileAnalysis } from "../lib/api";
import { cn } from "../lib/utils";

export function KnowledgeBasePage() {
    const [view, setView] = useState<'wizard' | 'results'>('wizard');
    const [step, setStep] = useState(1);
    const [file, setFile] = useState<File | null>(null);
    // const [isTraining, setIsTraining] = useState(false);
    const [progress, setProgress] = useState(0);

    // Step 2 Analysis Data
    const [analysis, setAnalysis] = useState<FileAnalysis | null>(null);
    const [analyzing, setAnalyzing] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            toast.success("File uploaded: " + selectedFile.name);

            // Auto-trigger Step 2 analysis
            setStep(2);
            setAnalyzing(true);
            try {
                const result = await api.analyzeFile(selectedFile);
                setAnalysis(result);
            } catch (err) {
                toast.error("Failed to analyze file structure");
            } finally {
                setAnalyzing(false);
            }
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleStartTraining = async () => {
        if (!file) return;
        // setIsTraining(true);
        setStep(3);
        toast.info("Starting training sequence...");

        const interval = setInterval(() => {
            setProgress(prev => Math.min(prev + Math.floor(Math.random() * 10), 95));
        }, 300);

        try {
            await api.processUpload(file);
            clearInterval(interval);
            setProgress(100);
            toast.success("Training Complete! The Brain has been updated.");

            setTimeout(() => {
                // setIsTraining(false);
                setView('results');
            }, 1000);
        } catch (e) {
            clearInterval(interval);
            // setIsTraining(false);
            toast.error("Training failed.");
        }
    };

    const handleReset = () => {
        setFile(null);
        setStep(1);
        setProgress(0);
        setAnalysis(null);
        setView('wizard');
    };

    if (view === 'results') {
        return (
            <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl flex items-center gap-6">
                    <div className="h-16 w-16 bg-green-500 rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-green-500/20">
                        <Brain className="h-8 w-8 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Model Successfully Retrained</h2>
                        <p className="text-slate-600 dark:text-slate-300">
                            Your dashboard has been completely updated based on <strong>{file?.name}</strong>.
                            The engine is now using <span className="font-mono bg-slate-200 dark:bg-slate-800 px-1 rounded">{analysis?.rowCount}</span> new historical records for prediction.
                        </p>
                    </div>
                </div>

                <div className="flex justify-center">
                    <Button onClick={handleReset} variant="outline" className="mt-4">
                        Train with another dataset
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold tracking-tight">Knowledge Base Management</h2>
                <p className="text-slate-500">Train the "Brain" with historical ticket data to improve AI accuracy.</p>
            </div>

            <Card className="glass-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="h-5 w-5 text-sap-blue" /> Training Wizard
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">

                    {/* Step 1: Upload */}
                    <div className={cn("transition-all duration-300", step > 1 ? "opacity-50" : "opacity-100")}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn("h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm", step > 1 ? "bg-green-500 text-white" : "bg-sap-blue text-white")}>
                                {step > 1 ? <CheckCircle2 className="h-5 w-5" /> : "1"}
                            </div>
                            <h3 className="font-semibold text-lg">Upload Data Source</h3>
                        </div>

                        {step === 1 && (
                            <div
                                onClick={triggerFileInput}
                                className="group flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl border-slate-300 hover:border-sap-blue hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
                            >
                                <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors mb-3">
                                    <Upload className="h-6 w-6 text-slate-500 group-hover:text-sap-blue" />
                                </div>
                                <div className="text-center space-y-1">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">Click to upload file</span>
                                    <p className="text-xs text-slate-500">Supported formats: .csv, .xlsx</p>
                                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv,.xlsx,.xls" onChange={handleFileSelect} />
                                </div>
                            </div>
                        )}
                        {step > 1 && file && (
                            <div className="ml-11 flex items-center gap-2 text-sm text-slate-500 bg-slate-50 dark:bg-slate-900 p-2 rounded border">
                                <FileSpreadsheet className="h-4 w-4" /> {file.name}
                            </div>
                        )}
                    </div>

                    {/* Step 2: Analysis & Review */}
                    <div className={cn("transition-all duration-300", step === 2 ? "opacity-100" : "opacity-40 grayscale")}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn("h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm", step > 2 ? "bg-green-500 text-white" : step === 2 ? "bg-sap-blue text-white" : "bg-slate-200 text-slate-500")}>
                                {step > 2 ? <CheckCircle2 className="h-5 w-5" /> : "2"}
                            </div>
                            <h3 className="font-semibold text-lg">Data Analysis</h3>
                        </div>

                        {step === 2 && (
                            <div className="ml-11 space-y-4">
                                {analyzing ? (
                                    <div className="flex items-center gap-2 text-sap-blue">
                                        <Loader2 className="h-4 w-4 animate-spin" /> Analyzing structure...
                                    </div>
                                ) : analysis ? (
                                    <div className="grid gap-4 md:grid-cols-3 animate-in fade-in slide-in-from-left-2">
                                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs text-slate-500 uppercase font-bold mb-1 flex items-center gap-1"><Database className="h-3 w-3" /> Records</div>
                                            <div className="text-2xl font-bold">{analysis.rowCount}</div>
                                        </div>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs text-slate-500 uppercase font-bold mb-1 flex items-center gap-1"><Calendar className="h-3 w-3" /> Range</div>
                                            <div className="text-sm font-medium break-words">{analysis.dateRange}</div>
                                        </div>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs text-slate-500 uppercase font-bold mb-1 flex items-center gap-1"><Sparkles className="h-3 w-3" /> Quality</div>
                                            <div className="text-2xl font-bold text-green-600">{analysis.qualityScore}%</div>
                                        </div>

                                        <div className="col-span-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-lg flex gap-3 text-sm text-amber-900 dark:text-amber-100">
                                            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                                            <div>
                                                <strong>Ready to Train:</strong> The engine will ingest {analysis.rowCount} records.
                                                This process will overwrite the existing prediction model.
                                            </div>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>

                    {/* Step 3: Training */}
                    <div className={cn("transition-all duration-300", step === 3 ? "opacity-100" : "opacity-40 grayscale")}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn("h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm", step === 3 ? "bg-sap-blue text-white" : "bg-slate-200 text-slate-500")}>
                                3
                            </div>
                            <h3 className="font-semibold text-lg">Training Model</h3>
                        </div>

                        {step === 3 && (
                            <div className="ml-11 space-y-2">
                                <div className="flex justify-between text-sm font-medium">
                                    <span>Building TF-IDF Index & Vectorizing...</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-sap-blue transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                        {step === 2 && !analyzing && (
                            <Button onClick={handleStartTraining} size="lg" className="px-8 shadow-lg shadow-blue-500/20">
                                <PlayCircle className="mr-2 h-4 w-4" /> Start Training
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
