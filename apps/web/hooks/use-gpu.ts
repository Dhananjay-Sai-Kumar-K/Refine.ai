import { useState, useEffect } from 'react';

export function useGPU() {
    const [hasGPU, setHasGPU] = useState<boolean>(false);
    const [adapterInfo, setAdapterInfo] = useState<string>('');

    useEffect(() => {
        const checkGPU = async () => {
            if (!navigator.gpu) {
                setHasGPU(false);
                return;
            }

            try {
                const adapter = await navigator.gpu.requestAdapter();
                if (adapter) {
                    setHasGPU(true);
                    // 'info' is the standard property now. Fallback to requestAdapterInfo if (very) old browser.
                    const info = adapter.info || await (adapter as any).requestAdapterInfo();
                    setAdapterInfo(info.description || info.device || 'WebGPU Adapter');
                }
            } catch (e) {
                console.error("WebGPU access failed:", e);
                setHasGPU(false);
            }
        };

        checkGPU();
    }, []);

    return { hasGPU, adapterInfo };
}
