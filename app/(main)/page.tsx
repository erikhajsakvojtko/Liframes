"use client"

import { SleepCard } from "@/components/dashboard/SleepCard"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Plus, Dumbbell, Flame } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tighter text-glow">Today</h1>
                    <p className="text-muted-foreground mt-1">Your daily overview</p>
                </div>
                <Button size="icon" variant="primary" className="rounded-full shadow-[0_0_20px_oklch(from_var(--primary)_l_c_h_/_0.6)] w-12 h-12">
                    <Plus className="h-6 w-6" />
                </Button>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
                <motion.div variants={item} className="h-full">
                    <Link href="/track/sleep" className="block h-full">
                        <SleepCard />
                    </Link>
                </motion.div>

                <motion.div variants={item} className="h-full">
                    <Link href="/track/workout" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-emerald-200">Workout</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Tap to log activity</p>
                                    </div>
                                    <div className="p-2 bg-emerald-500/20 rounded-full text-emerald-400 group-hover:text-emerald-300 group-hover:bg-emerald-500/30 transition-colors">
                                        <Dumbbell className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    {/* Placeholder for future activity chart/summary */}
                                    <div className="h-1.5 w-full bg-emerald-950/50 rounded-full overflow-hidden">
                                        <div className="h-full w-0 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                    </div>
                                    <p className="text-xs text-emerald-500/80 mt-2 font-mono">NO ACTIVITY LOGGED</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                <motion.div variants={item} className="h-full">
                    <Link href="/track/nutrition" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-orange-200">Nutrition</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Tap to log meals</p>
                                    </div>
                                    <div className="p-2 bg-orange-500/20 rounded-full text-orange-400 group-hover:text-orange-300 group-hover:bg-orange-500/30 transition-colors">
                                        <Flame className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    {/* Placeholder for calories */}
                                    <div className="h-1.5 w-full bg-orange-950/50 rounded-full overflow-hidden">
                                        <div className="h-full w-1/3 bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]" />
                                    </div>
                                    <p className="text-xs text-orange-500/80 mt-2 font-mono">840 / 2400 KCAL</p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>
            </motion.div>

            {/* Quote / Insight Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <div className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-md relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/20 rounded-full blur-[50px] mix-blend-screen animate-pulse-slow" />
                    <h2 className="text-lg font-medium relative z-10 italic">"The only bad workout is the one that didn't happen."</h2>
                    <p className="text-sm text-muted-foreground mt-2 relative z-10">— Unknown</p>
                </div>
            </motion.div>
        </div>
    )
}
