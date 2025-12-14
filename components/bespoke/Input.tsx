"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: string;
    icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, error, icon, ...props }, ref) => {
        const [isFocused, setIsFocused] = React.useState(false);

        return (
            <div className="relative group">
                <div
                    className={cn(
                        "relative flex items-center w-full rounded-xl border bg-black/20 backdrop-blur-sm transition-all duration-200",
                        isFocused
                            ? "border-primary ring-1 ring-primary/20 shadow-[0_0_15px_oklch(from_var(--primary)_l_c_h_/_0.15)]"
                            : "border-white/10 hover:border-white/20",
                        error ? "border-destructive ring-destructive/20" : "",
                        className
                    )}
                >
                    {icon && (
                        <div className="pl-3 text-muted-foreground/70">
                            {icon}
                        </div>
                    )}
                    <input
                        type={type}
                        className={cn(
                            "flex w-full bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                            icon ? "pl-3" : ""
                        )}
                        ref={ref}
                        onFocus={(e) => {
                            setIsFocused(true);
                            props.onFocus?.(e);
                        }}
                        onBlur={(e) => {
                            setIsFocused(false);
                            props.onBlur?.(e);
                        }}
                        {...props}
                    />
                </div>

                <AnimatePresence>
                    {error && (
                        <motion.p
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="absolute right-0 -bottom-6 text-xs text-destructive font-medium"
                        >
                            {error}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>
        );
    }
);
Input.displayName = "BespokeInput";
