'use client';

import { useChat } from '@ai-sdk/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Send, Sparkles, X, MessageSquare } from 'lucide-react'; // Assuming lucide-react is available, or use SVGs

export function Copilot() {
    const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat() as any;
    const [isOpen, setIsOpen] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="mb-4 w-80 sm:w-96 bg-neutral-900/90 backdrop-blur-xl border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[500px]"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-neutral-800 bg-neutral-900/50 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-purple-500/20 rounded-lg">
                                    <Sparkles className="w-4 h-4 text-purple-400" />
                                </div>
                                <h3 className="font-semibold text-white text-sm">Refine AI Copilot</h3>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-neutral-500 hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 && (
                                <div className="text-center text-neutral-500 text-sm mt-8 px-4">
                                    <p>👋 Hi! I'm your AI editing assistant.</p>
                                    <p className="mt-2">Ask me to analyze your video or suggest enhancement settings.</p>
                                </div>
                            )}
                            {messages.map((m: any) => (
                                <div
                                    key={m.id}
                                    className={cn(
                                        "flex w-full text-sm",
                                        m.role === 'user' ? "justify-end" : "justify-start"
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "px-4 py-2.5 max-w-[85%] rounded-2xl",
                                            m.role === 'user'
                                                ? "bg-purple-600 text-white rounded-br-none"
                                                : "bg-neutral-800 text-neutral-200 rounded-bl-none"
                                        )}
                                    >
                                        {m.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start w-full">
                                    <div className="bg-neutral-800 px-4 py-2 rounded-2xl rounded-bl-none flex gap-1">
                                        <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSubmit} className="p-4 border-t border-neutral-800 bg-neutral-900/50">
                            <div className="relative">
                                <input
                                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 transition-colors pr-10"
                                    value={input}
                                    placeholder="Ask about your video..."
                                    onChange={handleInputChange}
                                />
                                <button
                                    type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FAB */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center",
                    isOpen ? "bg-neutral-800 text-white" : "bg-purple-600 text-white hover:bg-purple-500 hover:shadow-purple-500/25"
                )}
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
            </motion.button>
        </div>
    );
}
