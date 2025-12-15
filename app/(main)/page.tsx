"use client"
import { useQuery } from "@tanstack/react-query"
import { SleepCard } from "@/components/dashboard/SleepCard"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Plus, Dumbbell, Flame, Loader2, Activity, Users, Film, CreditCard, Car, Home } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { format } from "date-fns"
import { getIcon } from "@/lib/icons"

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
    // Fetch today's analytics (we'll pluck the last item from the 7-day history)
    const { data: analytics, isLoading: analyticsLoading } = useQuery({
        queryKey: ['analytics'],
        queryFn: async () => {
            const res = await fetch('/api/analytics')
            if (!res.ok) throw new Error('Failed to fetch analytics')
            return res.json()
        }
    })

    // Fetch user goals
    const { data: goals, isLoading: goalsLoading } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const res = await fetch('/api/settings')
            if (!res.ok) throw new Error('Failed to fetch settings')
            return res.json()
        }
    })

    // Fetch custom frames
    const { data: frames, isLoading: framesLoading } = useQuery({
        queryKey: ['frames'],
        queryFn: async () => {
            const res = await fetch('/api/frames')
            if (!res.ok) throw new Error('Failed to fetch frames')
            return res.json()
        }
    })

    // Fetch Habits for today
    const todayStr = format(new Date(), 'yyyy-MM-dd')
    const { data: habits } = useQuery({
        queryKey: ['habits', todayStr],
        queryFn: async () => {
            const res = await fetch(`/api/habits?date=${todayStr}`)
            if (!res.ok) return []
            return res.json()
        }
    })

    // Fetch Contacts (for next birthday)
    const { data: contacts } = useQuery({
        queryKey: ['contacts'],
        queryFn: async () => {
            const res = await fetch('/api/contacts')
            if (!res.ok) return []
            return res.json()
        }
    })

    // Fetch Vault (for recent items)
    const { data: vaultItems } = useQuery({
        queryKey: ['vault'],
        queryFn: async () => {
            const res = await fetch('/api/vault')
            if (!res.ok) return []
            return res.json()
        }
    })

    // Fetch Finance (for monthly cost)
    const { data: subscriptions } = useQuery({
        queryKey: ['subscriptions'],
        queryFn: async () => {
            const res = await fetch('/api/finance/subscriptions')
            if (!res.ok) return []
            return res.json()
        }
    })

    // Fetch Vehicles
    const { data: vehicles } = useQuery({
        queryKey: ['vehicles'],
        queryFn: async () => {
            const res = await fetch('/api/vehicles')
            if (!res.ok) return []
            return res.json()
        }
    })

    // Fetch Properties
    const { data: properties } = useQuery({
        queryKey: ['properties'],
        queryFn: async () => {
            const res = await fetch('/api/properties')
            if (!res.ok) return []
            return res.json()
        }
    })

    const loading = analyticsLoading || goalsLoading || framesLoading

    // Get today's data (last item in array)
    const todayData = analytics?.[analytics.length - 1] || {
        sleep: 0,
        calories: 0,
        workouts: 0
    }

    const calorieGoal = goals?.goal_calories || 2500
    const calorieProgress = Math.min((todayData.calories / calorieGoal) * 100, 100)

    // Compute Habit Stats
    const totalHabits = habits?.length || 0
    const completedHabits = habits?.filter((h: any) => h.today_log?.completed).length || 0

    // Compute Next Birthday
    const getNextBirthday = () => {
        if (!contacts || contacts.length === 0) return null
        const today = new Date()
        const currentYear = today.getFullYear()

        let sorted = contacts
            .filter((c: any) => c.birthday)
            .map((c: any) => {
                const birthDate = new Date(c.birthday)
                let nextBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate())
                if (nextBirthday < today) {
                    nextBirthday = new Date(currentYear + 1, birthDate.getMonth(), birthDate.getDate())
                }
                const diffTime = Math.abs(nextBirthday.getTime() - today.getTime())
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                return { ...c, nextBirthday, diffDays }
            })
            .sort((a: any, b: any) => a.diffDays - b.diffDays)

        return sorted[0]
    }
    const nextBirthday = getNextBirthday()

    // Compute Vault Stats
    const recentVaultItem = vaultItems?.[0]
    const totalVaultItems = vaultItems?.length || 0

    // Compute Finance Stats
    const totalMonthlyCost = subscriptions?.reduce((acc: number, sub: any) => {
        if (!sub.active) return acc // Assuming all fetched are active or field exists, API response wasn't fully inspected for 'active' field but page logic used it. 
        // Logic from finance page:
        let cost = parseFloat(sub.cost)
        if (sub.billing_cycle === 'yearly') cost /= 12
        if (sub.billing_cycle === 'weekly') cost *= 4.33
        return acc + cost
    }, 0) || 0

    // Compute Vehicle Stats
    const totalVehicles = vehicles?.length || 0
    const primaryVehicle = vehicles?.[0]

    // Compute Property Stats
    const totalProperties = properties?.length || 0
    const totalPropertyValue = properties?.reduce((acc: number, p: any) => acc + (p.current_value || 0), 0) || 0

    if (loading) {
        return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>
    }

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
                    {/* Pass real sleep data if SleepCard supports props, otherwise it fetches its own or needs refactor */}
                    {/* Assuming SleepCard handles its own fetching or we wrap it later. For now, we link it. */}
                    <Link href="/track/sleep" className="block h-full">
                        {/* We can overlay the real value if SleepCard is static */}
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
                                        <p className="text-muted-foreground text-sm mt-1">
                                            {todayData.workouts > 0 ? "Great job today!" : "Tap to log activity"}
                                        </p>
                                    </div>
                                    <div className="p-2 bg-emerald-500/20 rounded-full text-emerald-400 group-hover:text-emerald-300 group-hover:bg-emerald-500/30 transition-colors">
                                        <Dumbbell className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="h-1.5 w-full bg-emerald-950/50 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000"
                                            style={{ width: todayData.workouts > 0 ? "100%" : "0%" }}
                                        />
                                    </div>
                                    <p className="text-xs text-emerald-500/80 mt-2 font-mono">
                                        {todayData.workouts > 0 ? "COMPLETED" : "NO ACTIVITY LOGGED"}
                                    </p>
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
                                    <div className="h-1.5 w-full bg-orange-950/50 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)] transition-all duration-1000"
                                            style={{ width: `${calorieProgress}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-orange-500/80 mt-2 font-mono">
                                        {todayData.calories} / {calorieGoal} KCAL
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>
                <motion.div variants={item} className="h-full">
                    <Link href="/track/habits" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-blue-200">Habits</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Build consistency</p>
                                    </div>
                                    <div className="p-2 bg-blue-500/20 rounded-full text-blue-400 group-hover:text-blue-300 group-hover:bg-blue-500/30 transition-colors">
                                        <Activity className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <p className="text-xs text-blue-500/80 mt-2 font-mono">
                                        {totalHabits > 0 ? `${completedHabits} / ${totalHabits} COMPLETED` : "NO HABITS SET"}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* People / Contacts */}
                <motion.div variants={item} className="h-full">
                    <Link href="/people" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-indigo-200">People</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Connections & Dates</p>
                                    </div>
                                    <div className="p-2 bg-indigo-500/20 rounded-full text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-500/30 transition-colors">
                                        <Users className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex flex-col">
                                        <p className="text-xs text-indigo-500/80 mt-2 font-mono uppercase">
                                            {nextBirthday ? "Upcoming Birthday" : "Contacts"}
                                        </p>
                                        <p className="text-sm font-medium truncate">
                                            {nextBirthday ? `${nextBirthday.name} (${nextBirthday.diffDays} days)` : `${contacts?.length || 0} People`}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* Vault */}
                <motion.div variants={item} className="h-full">
                    <Link href="/vault" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-rose-500 bg-gradient-to-br from-rose-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-rose-200">Vault</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Media Library</p>
                                    </div>
                                    <div className="p-2 bg-rose-500/20 rounded-full text-rose-400 group-hover:text-rose-300 group-hover:bg-rose-500/30 transition-colors">
                                        <Film className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex flex-col">
                                        <p className="text-xs text-rose-500/80 mt-2 font-mono uppercase">
                                            {recentVaultItem ? "Latest Addition" : "Library"}
                                        </p>
                                        <p className="text-sm font-medium truncate">
                                            {recentVaultItem ? recentVaultItem.title : `${totalVaultItems} Items`}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* Finance */}
                <motion.div variants={item} className="h-full">
                    <Link href="/finance" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-yellow-200">Finance</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Assets & Expenses</p>
                                    </div>
                                    <div className="p-2 bg-yellow-500/20 rounded-full text-yellow-400 group-hover:text-yellow-300 group-hover:bg-yellow-500/30 transition-colors">
                                        <CreditCard className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex flex-col">
                                        <p className="text-xs text-yellow-500/80 mt-2 font-mono">MONTHLY SPEND</p>
                                        <p className="text-lg font-bold">
                                            ${totalMonthlyCost.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* Vehicles */}
                <motion.div variants={item} className="h-full">
                    <Link href="/vehicles" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-red-500 bg-gradient-to-br from-red-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-red-200">Vehicles</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Fleet Management</p>
                                    </div>
                                    <div className="p-2 bg-red-500/20 rounded-full text-red-400 group-hover:text-red-300 group-hover:bg-red-500/30 transition-colors">
                                        <Car className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex flex-col">
                                        <p className="text-xs text-red-500/80 mt-2 font-mono uppercase">
                                            {primaryVehicle ? primaryVehicle.name : "My Garage"}
                                        </p>
                                        <p className="text-sm font-medium truncate">
                                            {totalVehicles > 0 ? `${totalVehicles} Vehicles` : "No vehicles"}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* Properties */}
                <motion.div variants={item} className="h-full">
                    <Link href="/properties" className="block h-full">
                        <Card hoverEffect className="h-full border-l-4 border-l-teal-500 bg-gradient-to-br from-teal-500/5 to-transparent group cursor-pointer">
                            <CardContent className="h-full flex flex-col justify-between p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-teal-200">Properties</h3>
                                        <p className="text-muted-foreground text-sm mt-1">Real Estate Assets</p>
                                    </div>
                                    <div className="p-2 bg-teal-500/20 rounded-full text-teal-400 group-hover:text-teal-300 group-hover:bg-teal-500/30 transition-colors">
                                        <Home className="h-5 w-5" />
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex flex-col">
                                        <p className="text-xs text-teal-500/80 mt-2 font-mono uppercase">
                                            PORTFOLIO VALUE
                                        </p>
                                        <p className="text-sm font-medium truncate">
                                            {totalProperties > 0 ? `$${totalPropertyValue.toLocaleString()}` : "No properties"}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </motion.div>

                {/* Custom Frames */}
                {frames?.map((frame: any) => {
                    const Icon = getIcon(frame.icon)
                    return (
                        <motion.div key={frame.id} variants={item} className="h-full">
                            <Link href={`/frames/${frame.slug}`} className="block h-full">
                                <Card hoverEffect className="h-full border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-500/5 to-transparent group cursor-pointer">
                                    <CardContent className="h-full flex flex-col justify-between p-6">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold text-lg text-purple-200">{frame.name}</h3>
                                                <p className="text-muted-foreground text-sm mt-1">{frame.description || "Custom Tracker"}</p>
                                            </div>
                                            <div className="p-2 bg-purple-500/20 rounded-full text-purple-400 group-hover:text-purple-300 group-hover:bg-purple-500/30 transition-colors">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                        </div>
                                        <div className="mt-8">
                                            <p className="text-xs text-purple-500/80 mt-2 font-mono">TAP TO VIEW & LOG</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </motion.div>
                    )
                })}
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
