"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { Button } from "@/components/bespoke/Button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Plus, Flame, Utensils, Trash2, ChevronDown } from "lucide-react"
import { Progress } from "@/components/bespoke/Progress"

export default function NutritionPage() {
    const [isLogging, setIsLogging] = useState(false)
    const queryClient = useQueryClient()

    // State
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
    const [mealType, setMealType] = useState("breakfast")
    const [foodName, setFoodName] = useState("")
    const [calories, setCalories] = useState("")
    const [protein, setProtein] = useState("")
    const [carbs, setCarbs] = useState("")
    const [fat, setFat] = useState("")

    const { data: profile } = useQuery({
        queryKey: ["settings"],
        queryFn: async () => {
            const res = await fetch("/api/settings")
            if (!res.ok) return null
            return res.json()
        },
        staleTime: 1000 * 60 * 5 // Cache for 5 mins
    })

    // Goals (From settings or defaults)
    const GOAL_CALORIES = profile?.goal_calories || 2500
    const GOAL_PROTEIN = profile?.goal_protein || 180
    const GOAL_CARBS = profile?.goal_carbs || 250
    const GOAL_FAT = profile?.goal_fat || 80

    const { data: logs, isLoading } = useQuery({
        queryKey: ['nutrition', date],
        queryFn: async () => {
            const res = await fetch(`/api/nutrition?date=${date}`)
            if (!res.ok) throw new Error('Failed to fetch nutrition logs')
            return res.json()
        }
    })

    const mutation = useMutation({
        mutationFn: async (vars: any) => {
            const res = await fetch('/api/nutrition', {
                method: 'POST',
                body: JSON.stringify(vars)
            })
            if (!res.ok) throw new Error('Failed to save log')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['nutrition'] })
            setIsLogging(false)
            setFoodName("")
            setCalories("")
            setProtein("")
            setCarbs("")
            setFat("")
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/nutrition?id=${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete log')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['nutrition'] })
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({
            date,
            meal_type: mealType,
            food_name: foodName,
            calories: calories || 0,
            protein_g: protein || 0,
            carbs_g: carbs || 0,
            fat_g: fat || 0
        })
    }

    // Calculations
    const totalCalories = logs?.reduce((acc: number, log: any) => acc + (log.calories || 0), 0) || 0
    const totalProtein = logs?.reduce((acc: number, log: any) => acc + (log.protein_g || 0), 0) || 0
    const totalCarbs = logs?.reduce((acc: number, log: any) => acc + (log.carbs_g || 0), 0) || 0
    const totalFat = logs?.reduce((acc: number, log: any) => acc + (log.fat_g || 0), 0) || 0

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Nutrition</h1>
                <Button onClick={() => setIsLogging(!isLogging)} variant={isLogging ? "secondary" : "primary"}>
                    {isLogging ? "Cancel" : <><Plus className="mr-2 h-4 w-4" /> Log Food</>}
                </Button>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4">
                <Card className="bg-gradient-to-br from-primary/20 via-primary/5 to-transparent border-primary/20">
                    <CardContent className="pt-6">
                        <div className="flex justify-between items-end mb-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Calories</p>
                                <h2 className="text-3xl font-bold">{totalCalories} <span className="text-base text-muted-foreground font-normal">/ {GOAL_CALORIES}</span></h2>
                            </div>
                            <Flame className={`h-8 w-8 ${totalCalories > GOAL_CALORIES ? "text-destructive" : "text-orange-500"}`} />
                        </div>
                        <Progress value={(totalCalories / GOAL_CALORIES) * 100} className="h-2" />
                    </CardContent>
                </Card>

                <div className="grid grid-cols-3 gap-2">
                    <Card className="bg-blue-500/10 border-blue-500/20">
                        <CardContent className="p-4 text-center">
                            <p className="text-xs text-blue-400 font-medium mb-1">Protein</p>
                            <p className="font-bold text-lg">{totalProtein}g</p>
                            <p className="text-[10px] text-muted-foreground">/ {GOAL_PROTEIN}g</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-green-500/10 border-green-500/20">
                        <CardContent className="p-4 text-center">
                            <p className="text-xs text-green-400 font-medium mb-1">Carbs</p>
                            <p className="font-bold text-lg">{totalCarbs}g</p>
                            <p className="text-[10px] text-muted-foreground">/ {GOAL_CARBS}g</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-yellow-500/10 border-yellow-500/20">
                        <CardContent className="p-4 text-center">
                            <p className="text-xs text-yellow-400 font-medium mb-1">Fat</p>
                            <p className="font-bold text-lg">{totalFat}g</p>
                            <p className="text-[10px] text-muted-foreground">/ {GOAL_FAT}g</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {isLogging && (
                <Card>
                    <CardHeader>
                        <CardTitle>Log Meals</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Date</Label>
                                <Input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Meal</Label>
                                    <div className="relative group">
                                        <div className="relative flex items-center w-full rounded-xl border border-white/10 bg-black/20 backdrop-blur-sm transition-all duration-200 hover:border-white/20">
                                            <select
                                                value={mealType}
                                                onChange={(e) => setMealType(e.target.value)}
                                                className="flex w-full appearance-none bg-transparent px-4 py-3 text-sm text-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <option value="breakfast" className="bg-zinc-950">Breakfast</option>
                                                <option value="lunch" className="bg-zinc-950">Lunch</option>
                                                <option value="dinner" className="bg-zinc-950">Dinner</option>
                                                <option value="snack" className="bg-zinc-950">Snack</option>
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Food Name</Label>
                                    <Input
                                        placeholder="e.g. Oatmeal"
                                        value={foodName}
                                        onChange={(e) => setFoodName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                                <div className="space-y-2">
                                    <Label className="text-xs">Kcal</Label>
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={calories}
                                        onChange={(e) => setCalories(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Prot (g)</Label>
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={protein}
                                        onChange={(e) => setProtein(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Carb (g)</Label>
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={carbs}
                                        onChange={(e) => setCarbs(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Fat (g)</Label>
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={fat}
                                        onChange={(e) => setFat(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={mutation.isPending}>
                                {mutation.isPending ? "Adding..." : "Add Food"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="space-y-6">
                {["breakfast", "lunch", "dinner", "snack"].map((type) => {
                    const mealLogs = logs?.filter((l: any) => l.meal_type === type)
                    if (!mealLogs?.length) return null

                    const mealCals = mealLogs.reduce((acc: number, l: any) => acc + (l.calories || 0), 0)

                    return (
                        <div key={type} className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <h3 className="font-semibold capitalize text-muted-foreground">{type}</h3>
                                <span className="font-medium">{mealCals} kcal</span>
                            </div>
                            {mealLogs.map((log: any) => (
                                <Card key={log.id} className="group">
                                    <CardContent className="p-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-secondary rounded-lg">
                                                <Utensils className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{log.food_name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {log.calories} kcal • {log.protein_g}p • {log.carbs_g}c • {log.fat_g}f
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/10"
                                            onClick={() => deleteMutation.mutate(log.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )
                })}

                {isLoading && <p className="text-center text-muted-foreground">Loading...</p>}
                {!isLoading && (!logs || logs.length === 0) && (
                    <p className="text-center py-8 text-muted-foreground">No food logged today.</p>
                )}
            </div>
        </div>
    )
}
