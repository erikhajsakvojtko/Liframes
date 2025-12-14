"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { Button } from "@/components/bespoke/Button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Dumbbell, Plus, Trash2, ChevronDown } from "lucide-react"
import { ExerciseBuilder, Exercise } from "@/components/track/ExerciseBuilder"

export default function WorkoutPage() {
    const [isLogging, setIsLogging] = useState(false)
    const queryClient = useQueryClient()

    // Form state
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
    const [type, setType] = useState("strength")
    const [name, setName] = useState("")
    const [duration, setDuration] = useState("")
    const [notes, setNotes] = useState("")
    const [exercises, setExercises] = useState<Exercise[]>([])

    const { data: workouts, isLoading } = useQuery({
        queryKey: ['workouts'],
        queryFn: async () => {
            const res = await fetch('/api/workout')
            if (!res.ok) throw new Error('Failed to fetch workouts')
            return res.json()
        }
    })

    const mutation = useMutation({
        mutationFn: async (vars: any) => {
            const res = await fetch('/api/workout', {
                method: 'POST',
                body: JSON.stringify(vars)
            })
            if (!res.ok) throw new Error('Failed to save workout')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workouts'] })
            setIsLogging(false)
            // Reset form
            setName("")
            setDuration("")
            setNotes("")
            setExercises([])
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/workout?id=${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete workout')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workouts'] })
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({
            date,
            workout_type: type,
            name: name || undefined,
            duration_minutes: duration ? parseInt(duration) : undefined,
            notes: notes || undefined,
            exercises
        })
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Workouts</h1>
                <Button onClick={() => setIsLogging(!isLogging)} variant={isLogging ? "secondary" : "primary"}>
                    {isLogging ? "Cancel" : <><Plus className="mr-2 h-4 w-4" /> Log Workout</>}
                </Button>
            </div>

            {isLogging && (
                <Card>
                    <CardHeader>
                        <CardTitle>Log Workout</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Type</Label>
                                    <div className="relative group">
                                        <div className="relative flex items-center w-full rounded-xl border border-white/10 bg-black/20 backdrop-blur-sm transition-all duration-200 hover:border-white/20">
                                            <select
                                                value={type}
                                                onChange={(e) => setType(e.target.value)}
                                                className="flex w-full appearance-none bg-transparent px-4 py-3 text-sm text-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <option value="strength" className="bg-zinc-950">Strength</option>
                                                <option value="bjj" className="bg-zinc-950">BJJ</option>
                                                <option value="kettlebell" className="bg-zinc-950">Kettlebell</option>
                                                <option value="cardio" className="bg-zinc-950">Cardio</option>
                                                <option value="custom" className="bg-zinc-950">Custom</option>
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Workout Name (Optional)</Label>
                                <Input
                                    placeholder="e.g. Upper Body Power"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Duration (minutes)</Label>
                                <Input
                                    type="number"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Notes</Label>
                                <textarea
                                    className="flex min-h-[80px] w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/20 backdrop-blur-sm transition-all duration-200 hover:border-white/20"
                                    placeholder="How did it feel?"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>

                            <ExerciseBuilder onChange={setExercises} />

                            <Button type="submit" className="w-full" disabled={mutation.isPending}>
                                {mutation.isPending ? "Saving..." : "Save Workout"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="space-y-4">
                {isLoading ? (
                    <p>Loading...</p>
                ) : workouts?.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No workouts logged yet.</p>
                ) : (
                    workouts?.map((workout: any) => (
                        <Card key={workout.id}>
                            <CardContent className="p-4 flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                    <Dumbbell className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold capitalize">{workout.name || workout.workout_type}</h3>
                                            <span className="text-sm text-muted-foreground">{format(new Date(workout.date), "MMM d")}</span>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                            onClick={() => deleteMutation.mutate(workout.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="text-sm text-muted-foreground flex gap-2">
                                        <span className="capitalize">{workout.workout_type}</span>
                                        {workout.duration_minutes && <span>• {workout.duration_minutes} min</span>}
                                        {workout.exercises && Array.isArray(workout.exercises) && workout.exercises.length > 0 && (
                                            <span>• {workout.exercises.length} Exercises</span>
                                        )}
                                    </div>
                                    {/* Detailed view of first few exercises if present */}
                                    {workout.exercises && Array.isArray(workout.exercises) && workout.exercises.length > 0 && (
                                        <div className="mt-3 space-y-1">
                                            {workout.exercises.slice(0, 3).map((ex: any, idx: number) => (
                                                <div key={idx} className="text-xs flex justify-between bg-accent/20 p-1.5 rounded-md">
                                                    <span className="font-medium">{ex.name}</span>
                                                    <span className="text-muted-foreground">
                                                        {ex.sets?.length} sets • Best: {Math.max(...(ex.sets?.map((s: any) => Number(s.weight)) || [0]))}kg
                                                    </span>
                                                </div>
                                            ))}
                                            {workout.exercises.length > 3 && (
                                                <p className="text-xs text-center text-muted-foreground pt-1">
                                                    + {workout.exercises.length - 3} more
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
