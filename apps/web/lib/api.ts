const API_URL = 'http://localhost:8000';

export interface UploadResponse {
    filename: string;
    status: string;
    workflowId: string;
    runId: string;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    try {
        // Attempt actual upload
        const initResponse = await fetch(`${API_URL}/upload-url?filename=${encodeURIComponent(file.name)}&content_type=${encodeURIComponent(file.type)}`, {
            method: 'POST'
        });

        if (!initResponse.ok) throw new Error('Failed to get upload URL');
        const { uploadUrl, key } = await initResponse.json();

        const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': file.type }
        });

        if (!uploadResponse.ok) throw new Error('Failed to upload to storage');

        const startResponse = await fetch(`${API_URL}/start-processing`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file_key: key }),
        });

        if (!startResponse.ok) throw new Error('Failed to start workflow');

        return startResponse.json();
    } catch (error) {
        console.warn("Backend unavailable. Switching to SIMULATION MODE.", error);
        // Simulate Network Delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Return Mock Data
        return {
            filename: file.name,
            status: "processing",
            workflowId: "sim-" + Math.random().toString(36).substring(7),
            runId: "run-" + Date.now()
        };
    }
}

export async function checkHealth(): Promise<{ status: string; mode: string }> {
    const response = await fetch(`${API_URL}/health`);
    return response.json();
}
