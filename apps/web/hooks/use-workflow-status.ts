import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:8000';

export interface WorkflowStatus {
    workflowId: string;
    status: 'processing' | 'completed' | 'failed';
    progress: number;
    temporalStatus: string;
}

export function useWorkflowStatus(workflowId: string | null) {
    const [status, setStatus] = useState<WorkflowStatus | null>(null);

    useEffect(() => {
        if (!workflowId) return;

        const checkStatus = async () => {
            // SIMULATION MODE
            if (workflowId.startsWith('sim-')) {
                setStatus(prev => {
                    const currentProgress = prev?.progress || 0;
                    if (currentProgress >= 100) {
                        return { workflowId, status: 'completed', progress: 100, temporalStatus: 'COMPLETED' };
                    }
                    return {
                        workflowId,
                        status: 'processing',
                        progress: Math.min(currentProgress + Math.floor(Math.random() * 15), 100),
                        temporalStatus: 'RUNNING'
                    };
                });
                return;
            }

            // REAL MODE
            try {
                const res = await fetch(`${API_URL}/status/${workflowId}`);
                if (res.ok) {
                    const data = await res.json();
                    setStatus(data);
                }
            } catch (e) {
                console.error("Poll failed", e);
            }
        };

        // Poll every 1s
        const interval = setInterval(checkStatus, 1000);
        checkStatus(); // Initial check

        return () => clearInterval(interval);
    }, [workflowId]);

    return status;
}
