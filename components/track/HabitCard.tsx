"use client"

import { Card, CardContent } from "@/components/bespoke/Card"
import { Button } from "@/components/bespoke/Button"
import { Check, Plus, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface HabitCardProps {
    habit: any
    log: any
    onToggle: (habitId: string, currentLog: any, target: number) => void
    onIncrement: (habitId: string, currentLog: any, amount: number) => void
}

export function HabitCard({ habit, log, onToggle, onIncrement }: HabitCardProps) {
    const isCompleted = log?.completed
    const currentCount = log?.count || 0
    const target = habit.target || 1
    const isNumeric = target > 1

    const colorMap: Record<string, string> = {
        emerald: "bg-emerald-500",
        blue: "bg-blue-500",
        purple: "bg-purple-500",
        orange: "bg-orange-500",
        pink: "bg-pink-500",
    }
    const colorClass = colorMap[habit.color] || "bg-emerald-500"
    const textClass = colorClass.replace("bg-", "text-")

    return (
        <Card className={cn(
            "transition-all duration-300 border-l-4",
            isCompleted ? `border-l-${habit.color}-500 bg-${habit.color}-500/10` : "border-l-transparent hover:bg-white/5"
        )}>
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <h3 className={cn("font-medium text-lg", isCompleted && "text-muted-foreground line-through decoration-white/20")}>
                        {habit.name}
                    </h3>
                    {habit.description && (
                        <p className="text-xs text-muted-foreground">{habit.description}</p>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {/* Numeric Counter */}
                    {isNumeric ? (
                        <div className="flex items-center gap-2 bg-black/20 rounded-lg p-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 rounded-md hover:bg-white/10"
                                onClick={() => onIncrement(habit.id, log, -1)}
                                disabled={currentCount <= 0}
                            >
                                <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm font-mono w-8 text-center">{currentCount}/{target}</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 rounded-md hover:bg-white/10"
                                onClick={() => onIncrement(habit.id, log, 1)}
                            >
                                <Plus className="h-3 w-3" />
                            </Button>
                        </div>
                    ) : (
                        // Checkbox Style
                        <Button
                            variant={isCompleted ? "primary" : "glass"}
                            size="icon"
                            className={cn(
                                "rounded-full h-10 w-10 transition-all duration-300",
                                isCompleted ? "shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "border-white/20 hover:border-white/40"
                            )}
                            onClick={() => onToggle(habit.id, log, target)}
                        >
                            <AnimatePresence mode="wait">
                                {isCompleted ? (
                                    <motion.div
                                        key="check"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                    >
                                        <Check className="h-5 w-5" />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="empty"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="h-5 w-5"
                                    />
                                )}
                            </AnimatePresence>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
