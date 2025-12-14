"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
    children: React.ReactNode;
    variant?: "primary" | "secondary" | "ghost" | "glass" | "danger";
    size?: "sm" | "md" | "lg" | "icon";
    isLoading?: boolean;
}

const variants = {
    primary: "bg-primary text-primary-foreground shadow-[0_0_20px_oklch(from_var(--primary)_l_c_h_/_0.5)] hover:bg-primary/90 hover:shadow-[0_0_30px_oklch(from_var(--primary)_l_c_h_/_0.7)] border-transparent",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent",
    ghost: "bg-transparent hover:bg-white/10 text-foreground border-transparent",
    glass: "glass-button text-foreground",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-[0_0_20px_oklch(from_var(--destructive)_l_c_h_/_0.4)] border-transparent",
};

const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg",
    md: "h-11 px-5 text-sm rounded-xl",
    lg: "h-14 px-8 text-base rounded-2xl",
    icon: "h-11 w-11 p-0 flex items-center justify-center rounded-xl",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => {
        return (
            <motion.button
                ref={ref}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className={cn(
                    "relative inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 overflow-hidden border",
                    variants[variant],
                    sizes[size],
                    className
                )}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-inherit">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    </div>
                )}
                <span className={cn("flex items-center gap-2", isLoading && "opacity-0")}>
                    {children}
                </span>

                {/* Subtle shimmer effect for primary buttons */}
                {variant === 'primary' && (
                    <motion.div
                        className="absolute inset-0 -translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{ translateX: ["100%", "200%"] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear", repeatDelay: 3 }}
                    />
                )}
            </motion.button>
        );
    }
);

Button.displayName = "BespokeButton";
