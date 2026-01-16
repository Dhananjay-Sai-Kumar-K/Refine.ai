import { useState, useEffect, useRef } from 'react';

export interface AIAnalysisResult {
    noiseLevel: string;
    suggestedModel: string;
}

export function useAIProcessing() {
    const [isReady, setIsReady] = useState(false);
    const [status, setStatus] = useState<'idle' | 'loading_model' | 'analyzing' | 'complete' | 'error'>('idle');
    const [result, setResult] = useState<AIAnalysisResult | null>(null);
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        workerRef.current = new Worker('/ai-worker.js', { type: 'module' });

        workerRef.current.onmessage = (event) => {
            const { status, result, error } = event.data;

            if (status === 'ready') {
                setIsReady(true);
                setStatus('idle');
            } else if (status === 'complete') {
                setResult(result);
                setStatus('complete');
            } else if (status === 'error') {
                console.error("AI Worker Error:", error);
                setStatus('error');
            }
        };

        setStatus('loading_model');
        workerRef.current.postMessage({ type: 'init' });

        return () => {
            workerRef.current?.terminate();
        };
    }, []);

    const analyzeFile = (file: File) => {
        if (!workerRef.current || !isReady) return;

        setStatus('analyzing');
        // In a real app, we'd extract a frame here. 
        // Passing file directly for now.
        workerRef.current.postMessage({ type: 'analyze', data: file });
    };

    return { isReady, status, result, analyzeFile };
}
