"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
}

export function Progress({ value = 0, max = 100, className, ...props }: ProgressProps) {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    return (
        <div
            className={cn(
                "relative h-2 w-full overflow-hidden rounded-full bg-secondary/30",
                className
            )}
            {...props}
        >
            <motion.div
                className="h-full bg-primary shadow-[0_0_10px_oklch(from_var(--primary)_l_c_h_/_0.5)]"
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            />
        </div>
    );
}
