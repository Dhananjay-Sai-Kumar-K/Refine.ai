import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

export function Collaborators() {
    // Demo Mode: Simulate users because we don't have a valid API Key for the demo
    const [count, setCount] = useState(1);

    useEffect(() => {
        const interval = setInterval(() => {
            // Randomly fluctuate between 1 and 4 users
            setCount(Math.floor(Math.random() * 4) + 1);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={cn(
            "fixed bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900/80 backdrop-blur border border-neutral-800 text-xs font-mono text-neutral-400 z-50",
            count > 0 && "text-green-400 border-green-500/20"
        )}>
            <div className={cn("w-2 h-2 rounded-full", count > 0 ? "bg-green-500 animate-pulse" : "bg-neutral-600")} />
            {count === 0 ? "Offline (Solo)" : `${count + 1} Users Online`}
        </div>
    );
}
