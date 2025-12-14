"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/bespoke/Card"
import { Progress } from "@/components/bespoke/Progress"
import { Moon } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"

export function SleepCard() {
    const { data: sleepLog, isLoading } = useQuery({
        queryKey: ['sleep', 'latest'],
        queryFn: async () => {
            const res = await fetch('/api/sleep?limit=1')
            if (!res.ok) throw new Error('Failed to fetch sleep')
            const data = await res.json()
            return data[0] || null
        }
    })

    const goal = 8 * 60 // 8 hours in minutes
    const duration = sleepLog?.duration_minutes || 0
    const percentage = Math.min((duration / goal) * 100, 100)

    const hours = Math.floor(duration / 60)
    const minutes = duration % 60

    return (
        <Card hoverEffect className="group cursor-pointer border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-500/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-none">
                <CardTitle className="text-sm font-medium text-purple-200">Sleep</CardTitle>
                <div className="p-2 bg-purple-500/20 rounded-full text-purple-400 group-hover:text-purple-300 group-hover:bg-purple-500/30 transition-colors">
                    <Moon className="h-4 w-4" />
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-200">
                    {isLoading ? (
                        <span className="animate-pulse">...</span>
                    ) : (
                        sleepLog ? `${hours}h ${minutes}m` : "--"
                    )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                    Goal: 8h
                </p>
                <Progress value={percentage} className="mt-4 h-1.5 [&>div]:bg-purple-500 [&>div]:shadow-[0_0_15px_rgba(168,85,247,0.5)] bg-purple-950/50" />
            </CardContent>
        </Card>
    )
}
