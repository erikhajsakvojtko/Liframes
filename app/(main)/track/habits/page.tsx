"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Plus, Loader2, X } from "lucide-react"
import { format } from "date-fns"
import { HabitCard } from "@/components/track/HabitCard"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useForm } from "react-hook-form"

export default function HabitsPage() {
    const queryClient = useQueryClient()
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
    const [isAddOpen, setIsAddOpen] = useState(false)

    // Fetch habits with logs for selected date
    const { data: habits, isLoading } = useQuery({
        queryKey: ['habits', date],
        queryFn: async () => {
            const res = await fetch(`/api/habits?date=${date}`)
            if (!res.ok) throw new Error('Failed to fetch habits')
            return res.json()
        }
    })

    // Mutation for toggling/logging
    const logMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/habits/log', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed to log')
            return res.json()
        },
        onMutate: async (newData) => {
            // Optimistic update
            await queryClient.cancelQueries({ queryKey: ['habits', date] })
            const previousHabits = queryClient.getQueryData(['habits', date])

            queryClient.setQueryData(['habits', date], (old: any) => {
                return old.map((h: any) => {
                    if (h.id === newData.habit_id) {
                        return {
                            ...h,
                            today_log: {
                                ...h.today_log,
                                count: newData.count,
                                completed: newData.completed
                            }
                        }
                    }
                    return h
                })
            })
            return { previousHabits }
        },
        onError: (err, newData, context: any) => {
            queryClient.setQueryData(['habits', date], context.previousHabits)
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['habits', date] })
        }
    })

    const handleToggle = (habitId: string, currentLog: any, target: number) => {
        const wasCompleted = currentLog?.completed
        const newCompleted = !wasCompleted
        // If becoming done, count = target. If undoing, count = 0
        const newCount = newCompleted ? target : 0

        logMutation.mutate({
            habit_id: habitId,
            date,
            count: newCount,
            completed: newCompleted
        })
    }

    const handleIncrement = (habitId: string, currentLog: any, amount: number) => {
        const currentCount = currentLog?.count || 0
        const newCount = Math.max(0, currentCount + amount)
        // Auto-complete if hitting target? Maybe let user decide, or auto.
        // Let's pass target via props to check if completed.
        // Actually, we need the habit object. `HabitCard` calls this.

        // For simplicity, we just update count. The DB/backend logic COULD settle completed,
        // but here we are explicit.
        // Let's assume hitting target = completed.
        const habit = habits.find((h: any) => h.id === habitId)
        const target = habit.target || 1
        const completed = newCount >= target

        logMutation.mutate({
            habit_id: habitId,
            date,
            count: newCount,
            completed
        })
    }

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">Habits</h1>
                    <p className="text-muted-foreground">{format(new Date(date), "EEEE, MMMM do")}</p>
                </div>
                <Button onClick={() => setIsAddOpen(true)} variant="primary">
                    <Plus className="mr-2 h-4 w-4" /> New Habit
                </Button>
            </div>

            {/* Date Picker / Navigation could go here */}

            {isLoading ? (
                <div className="flex bg-transparent h-40 items-center justify-center">
                    <Loader2 className="animate-spin text-primary" />
                </div>
            ) : habits?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-white/5 rounded-2xl border border-white/5">
                    <p>No habits tracked yet.</p>
                    <Button variant="ghost" onClick={() => setIsAddOpen(true)} className="text-primary hover:underline">Start tracking one today!</Button>
                </div>
            ) : (
                <div className="space-y-3">
                    {habits.map((habit: any) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            log={habit.today_log}
                            onToggle={handleToggle}
                            onIncrement={handleIncrement}
                        />
                    ))}
                </div>
            )}

            <AddHabitDialog open={isAddOpen} setOpen={setIsAddOpen} />
        </div>
    )
}

function AddHabitDialog({ open, setOpen }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/habits', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['habits'] })
            setOpen(false)
            reset()
        }
    })

    const onSubmit = (data: any) => {
        mutation.mutate({
            ...data,
            target: parseInt(data.target)
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Habit</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Name</Label>
                        <Input {...register("name", { required: true })} placeholder="e.g. Meditate" />
                    </div>
                    <div className="space-y-2">
                        <Label>Description (Optional)</Label>
                        <Input {...register("description")} placeholder="e.g. 10 mins in the morning" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Target</Label>
                            <Input
                                type="number"
                                {...register("target")}
                                defaultValue={1}
                                min={1}
                            />
                            <p className="text-[10px] text-muted-foreground">Set {'>'} 1 for numeric habits (e.g. 8 cups)</p>
                        </div>
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <select
                                {...register("color")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="emerald" className="bg-zinc-950">Emerald</option>
                                <option value="blue" className="bg-zinc-950">Blue</option>
                                <option value="purple" className="bg-zinc-950">Purple</option>
                                <option value="orange" className="bg-zinc-950">Orange</option>
                                <option value="pink" className="bg-zinc-950">Pink</option>
                            </select>
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={mutation.isPending}>
                        Create Habit
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
