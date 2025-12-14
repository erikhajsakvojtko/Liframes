"use client"

import Link from "next/link"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/bespoke/Card"
import { Moon, Dumbbell, Utensils, ArrowRight } from "lucide-react"

export default function TrackPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">Tracking</h1>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Link href="/track/workout">
                    <Card hoverEffect className="h-full border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-colors">
                        <CardHeader>
                            <Dumbbell className="h-8 w-8 text-blue-400 mb-2" />
                            <CardTitle>Workout</CardTitle>
                            <CardDescription>Log your exercises and gains</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-blue-300">
                                Start Logging <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/track/nutrition">
                    <Card hoverEffect className="h-full border-green-500/20 bg-green-500/5 hover:bg-green-500/10 transition-colors">
                        <CardHeader>
                            <Utensils className="h-8 w-8 text-green-400 mb-2" />
                            <CardTitle>Nutrition</CardTitle>
                            <CardDescription>Track calories and macros</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-green-300">
                                Log Meal <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/track/sleep">
                    <Card hoverEffect className="h-full border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 transition-colors">
                        <CardHeader>
                            <Moon className="h-8 w-8 text-purple-400 mb-2" />
                            <CardTitle>Sleep</CardTitle>
                            <CardDescription>Monitor your rest and recovery</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-purple-300">
                                Log Sleep <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    )
}
