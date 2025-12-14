"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

import { useState } from "react"
import { Button } from "@/components/bespoke/Button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { format } from "date-fns"
import { Clock, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export default function SleepPage() {
    const [date, setDate] = useState<string>(format(new Date(), "yyyy-MM-dd"))
    const [bedtime, setBedtime] = useState("")
    const [wakeTime, setWakeTime] = useState("")

    const queryClient = useQueryClient()
    const router = useRouter()

    const mutation = useMutation({
        mutationFn: async (vars: { date: string, bedtime: string, wakeTime: string }) => {
            const res = await fetch('/api/sleep', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(vars)
            })
            if (!res.ok) throw new Error('Failed to save sleep log')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sleep'] })
            // Optional: reset form or show success message
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/sleep?id=${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete log')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sleep'] })
        }
    })

    const { data: history } = useQuery({
        queryKey: ['sleep', 'history'],
        queryFn: async () => {
            const res = await fetch('/api/sleep?limit=5')
            if (!res.ok) throw new Error('Failed to fetch history')
            return res.json()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!date) return

        mutation.mutate({
            date,
            bedtime,
            wakeTime
        })
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Sleep Tracking</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Log Sleep</CardTitle>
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
                                <Label htmlFor="bedtime">Bedtime</Label>
                                <Input
                                    id="bedtime"
                                    type="time"
                                    value={bedtime}
                                    onChange={(e) => setBedtime(e.target.value)}
                                    icon={<Clock className="h-4 w-4" />}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="waketime">Wake Time</Label>
                                <Input
                                    id="waketime"
                                    type="time"
                                    value={wakeTime}
                                    onChange={(e) => setWakeTime(e.target.value)}
                                    icon={<Clock className="h-4 w-4" />}
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full">Save Sleep Log</Button>
                    </form>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Recent History</h2>
                {/* Placeholder for history list */}
                <div className="space-y-4">
                    {history?.map((log: any) => (
                        <Card key={log.id}>
                            <CardContent className="p-4 flex justify-between items-center">
                                <div>
                                    <p className="font-medium">{format(new Date(log.date), "PPP")}</p>
                                    <p className="text-sm text-muted-foreground">{log.bedtime?.slice(0, 5)} - {log.wake_time?.slice(0, 5)}</p>
                                </div>
                                <div className="font-bold text-xl text-muted-foreground">
                                    {Math.floor(log.duration_minutes / 60)}h {log.duration_minutes % 60}m
                                </div>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteMutation.mutate(log.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
