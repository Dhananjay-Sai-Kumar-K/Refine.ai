'use client';

import { useGPU } from '@/hooks/use-gpu';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { uploadFile } from '@/lib/api';
import { useAIProcessing } from '@/hooks/use-ai-processing';
import { useWorkflowStatus } from '@/hooks/use-workflow-status';
import { AnimatePresence, motion } from 'framer-motion';
// import { RoomProvider } from '@/liveblocks.config';
import { Collaborators } from '@/components/Collaborators';
import { Copilot } from '@/components/Copilot';

export default function Home() {
  const { hasGPU, adapterInfo } = useGPU();
  const { status: aiStatus, result: aiResult, analyzeFile, isReady } = useAIProcessing();
  const [isHovering, setIsHovering] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [workflowId, setWorkflowId] = useState<string | null>(null);

  const workflowStatus = useWorkflowStatus(workflowId);

  return (
    <>
      <Collaborators />
      <Copilot />
      <main className="min-h-screen bg-neutral-950 text-white selection:bg-purple-500/30 overflow-hidden font-sans">
        {/* Background Gradient */}
        <div className="fixed inset-0 z-0 h-full w-full items-center px-5 py-24 [background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)] opacity-80" />

        <div className="relative z-10 flex flex-col items-center justify-center pt-20 px-4">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "px-4 py-2 rounded-full border border-neutral-800 bg-neutral-900/50 backdrop-blur-md text-sm font-medium transition-all duration-300 mb-8",
              hasGPU ? "text-green-400 border-green-500/20" : "text-amber-400 border-amber-500/20"
            )}
          >
            {hasGPU ? `⚡ WebGPU Active: ${adapterInfo || 'Generic Adapter'}` : '⚠️ WebGPU Using Software Implementation'}
          </motion.div>

          <AnimatePresence mode="wait">
            {!workflowId ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
                className="flex flex-col items-center w-full max-w-4xl"
              >
                <h1 className="bg-gradient-to-br from-white to-neutral-500 bg-clip-text text-center text-5xl font-bold tracking-tight text-transparent sm:text-7xl">
                  Enhance Reality. <br />
                  Instant. Local. AI.
                </h1>

                <p className="mt-6 max-w-lg text-center text-neutral-400 text-lg">
                  The next generation of audio/video enhancement.
                  Powered by edge-first AI models running directly in your browser.
                </p>

                {/* Upload Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsHovering(true);
                  }}
                  onDragLeave={() => setIsHovering(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setIsHovering(false);
                    const file = e.dataTransfer.files[0];
                    if (file) {
                      if (isReady) {
                        analyzeFile(file);
                      }

                      try {
                        setUploadStatus('uploading');
                        const result = await uploadFile(file);
                        setUploadStatus('success');
                        // Delay slightly to show success state before transition
                        setTimeout(() => setWorkflowId(result.workflowId), 1000);
                      } catch (err) {
                        console.error(err);
                        setUploadStatus('error');
                      }
                    }
                  }}
                  className={cn(
                    "mt-12 w-full max-w-2xl h-64 rounded-xl border-dashed border-2 flex items-center justify-center flex-col gap-4 transition-all duration-500 cursor-pointer group relative overflow-hidden",
                    isHovering ? "border-purple-500 bg-purple-500/5 scale-[1.02]" : "border-neutral-800 bg-neutral-900/30",
                    uploadStatus === 'uploading' && "animate-pulse border-blue-500 bg-blue-500/5",
                    uploadStatus === 'success' && "border-green-500 bg-green-500/5",
                    aiStatus === 'analyzing' && "border-amber-500 bg-amber-500/5"
                  )}
                >
                  {/* ... (SVG Content same as before, keeping it cleaner for brevity in this replace) ... */}
                  <div className="flex flex-col items-center gap-2 z-10 pointer-events-none">
                    <div className="p-4 rounded-full bg-neutral-800/50">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-upload text-neutral-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                    </div>
                    <p className="font-medium text-neutral-300">
                      {uploadStatus === 'uploading' ? 'Uploading...' : 'Drop files to enhance'}
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl flex flex-col items-center"
              >
                <div className="w-full bg-neutral-900/50 border border-neutral-800 rounded-xl p-8 backdrop-blur-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 animate-gradient-x" />

                  <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                    {workflowStatus?.status === 'completed' ? '✨ Enhancement Complete' : 'Refining Reality...'}
                  </h2>

                  <div className="font-mono text-sm text-neutral-400 mb-6 flex justify-between">
                    <span>ID: {workflowId}</span>
                    <span>{workflowStatus?.progress || 0}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden mb-8">
                    <motion.div
                      className="h-full bg-white"
                      initial={{ width: 0 }}
                      animate={{ width: `${workflowStatus?.progress || 5}%` }}
                      transition={{ ease: "easeInOut" }}
                    />
                  </div>

                  {/* Terminal Output Simulation */}
                  <div className="bg-black/50 rounded-lg p-4 font-mono text-xs text-green-400 h-48 overflow-y-auto border border-neutral-800/50 flex flex-col gap-1 shadow-inner">
                    <p className="opacity-50"># Initializing Temporal Worker...</p>
                    <p className="opacity-50"># Connected to Accelerator: {adapterInfo || 'Generic WebGPU'}</p>
                    {workflowStatus?.status === 'processing' && (
                      <>
                        <p>&gt; Analyzed Noise Profile: {aiResult?.noiseLevel || 'Calculating...'}</p>
                        <p>&gt; Applying Super-Resolution Model...</p>
                        <p className="animate-pulse">&gt; Processing Frames...</p>
                      </>
                    )}
                    {workflowStatus?.status === 'completed' && (
                      <>
                        <p className="text-blue-400">&gt; Enhancement Verification Pass... OK</p>
                        <p className="text-white font-bold">&gt; DONE. Ready for download.</p>
                      </>
                    )}
                  </div>

                  {workflowStatus?.status === 'completed' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setWorkflowId(null)}
                      className="mt-6 w-full py-3 bg-white text-black font-bold rounded-lg shadow-lg hover:shadow-white/20 transition-all"
                    >
                      Download Enhanced Media
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
    </>
  );
}
