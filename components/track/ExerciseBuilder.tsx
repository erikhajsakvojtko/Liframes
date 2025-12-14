"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/bespoke/Button"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Plus, Trash2, Dumbbell } from "lucide-react"
import { Card, CardContent } from "@/components/bespoke/Card"

export type WorkoutSet = {
    weight: string
    reps: string
    rpe: string
}

export type Exercise = {
    id: string
    name: string
    sets: WorkoutSet[]
}

interface ExerciseBuilderProps {
    onChange: (exercises: Exercise[]) => void
}

export function ExerciseBuilder({ onChange }: ExerciseBuilderProps) {
    const [exercises, setExercises] = useState<Exercise[]>([])

    // Notify parent whenever exercises change
    useEffect(() => {
        onChange(exercises)
    }, [exercises, onChange])

    const addExercise = () => {
        setExercises([
            ...exercises,
            {
                id: `ex-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                name: "",
                sets: [{ weight: "", reps: "", rpe: "" }]
            }
        ])
    }

    const removeExercise = (id: string) => {
        setExercises(exercises.filter(e => e.id !== id))
    }

    const updateExerciseName = (id: string, name: string) => {
        setExercises(exercises.map(e => e.id === id ? { ...e, name } : e))
    }

    const addSet = (exerciseId: string) => {
        setExercises(exercises.map(e => {
            if (e.id !== exerciseId) return e
            // Copy previous set values for convenience if available
            const lastSet = e.sets[e.sets.length - 1]
            const newSet = lastSet
                ? { ...lastSet }
                : { weight: "", reps: "", rpe: "" }
            return { ...e, sets: [...e.sets, newSet] }
        }))
    }

    const removeSet = (exerciseId: string, setIndex: number) => {
        setExercises(exercises.map(e => {
            if (e.id !== exerciseId) return e
            return { ...e, sets: e.sets.filter((_, idx) => idx !== setIndex) }
        }))
    }

    const updateSet = (exerciseId: string, setIndex: number, field: keyof WorkoutSet, value: string) => {
        setExercises(exercises.map(e => {
            if (e.id !== exerciseId) return e
            const newSets = [...e.sets]
            newSets[setIndex] = { ...newSets[setIndex], [field]: value }
            return { ...e, sets: newSets }
        }))
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Exercises</Label>
                <Button type="button" onClick={addExercise} variant="secondary" size="sm" className="gap-2">
                    <Plus className="h-4 w-4" /> Add Exercise
                </Button>
            </div>

            <div className="space-y-4">
                {exercises.map((exercise, exerciseIndex) => (
                    <Card key={exercise.id} className="relative overflow-visible border-dashed border-white/10 bg-white/5">
                        <CardContent className="pt-6 space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-full">
                                    <Dumbbell className="h-4 w-4 text-primary" />
                                </div>
                                <Input
                                    placeholder="Exercise Name (e.g. Bench Press)"
                                    value={exercise.name}
                                    onChange={(e) => updateExerciseName(exercise.id, e.target.value)}
                                    className="font-medium"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeExercise(exercise.id)}
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                <div className="grid grid-cols-10 gap-2 mb-2 px-1">
                                    <Label className="col-span-1 text-center text-xs text-muted-foreground">Set</Label>
                                    <Label className="col-span-3 text-center text-xs text-muted-foreground">kg/lbs</Label>
                                    <Label className="col-span-3 text-center text-xs text-muted-foreground">Reps</Label>
                                    <Label className="col-span-2 text-center text-xs text-muted-foreground">RPE</Label>
                                    <div className="col-span-1"></div>
                                </div>

                                {exercise.sets.map((set, setIndex) => (
                                    <div key={setIndex} className="grid grid-cols-10 gap-2 items-center">
                                        <div className="col-span-1 flex justify-center">
                                            <span className="text-sm font-medium text-muted-foreground">{setIndex + 1}</span>
                                        </div>
                                        <div className="col-span-3">
                                            <Input
                                                type="number"
                                                placeholder="0"
                                                className="h-8 text-center"
                                                value={set.weight}
                                                onChange={(e) => updateSet(exercise.id, setIndex, "weight", e.target.value)}
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <Input
                                                type="number"
                                                placeholder="0"
                                                className="h-8 text-center"
                                                value={set.reps}
                                                onChange={(e) => updateSet(exercise.id, setIndex, "reps", e.target.value)}
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                placeholder="-"
                                                className="h-8 text-center"
                                                max={10}
                                                value={set.rpe}
                                                onChange={(e) => updateSet(exercise.id, setIndex, "rpe", e.target.value)}
                                            />
                                        </div>
                                        <div className="col-span-1 flex justify-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                                onClick={() => removeSet(exercise.id, setIndex)}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="w-full text-xs text-muted-foreground dashed border border-dashed hover:bg-accent/50 h-8"
                                onClick={() => addSet(exercise.id)}
                            >
                                <Plus className="h-3 w-3 mr-1" /> Add Set
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
