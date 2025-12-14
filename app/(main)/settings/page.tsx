"use client"

import { useForm } from "react-hook-form"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/bespoke/Card"
import { Button } from "@/components/bespoke/Button"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Loader2, Save, CheckCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
    const queryClient = useQueryClient()
    const [success, setSuccess] = useState(false)
    const router = useRouter()

    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            goal_calories: 2500,
            goal_protein: 180,
            goal_carbs: 250,
            goal_fat: 80
        }
    })

    const { data: profile, isLoading } = useQuery({
        queryKey: ["settings"],
        queryFn: async () => {
            const res = await fetch("/api/settings")
            if (!res.ok) throw new Error("Failed")
            return res.json()
        }
    })

    useEffect(() => {
        if (profile) {
            reset(profile)
        }
    }, [profile, reset])

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/settings", {
                method: "POST",
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error("Failed to save")
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["settings"] })
            setSuccess(true)
            setTimeout(() => setSuccess(false), 3000)
        }
    })

    const onSubmit = (data: any) => {
        mutation.mutate({
            goal_calories: Number(data.goal_calories),
            goal_protein: Number(data.goal_protein),
            goal_carbs: Number(data.goal_carbs),
            goal_fat: Number(data.goal_fat)
        })
    }

    if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>

    return (
        <div className="space-y-6 pb-24">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">Settings</h1>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Card>
                    <CardHeader>
                        <CardTitle>Nutrition Goals</CardTitle>
                        <CardDescription>Set your daily macro targets</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Daily Calories</Label>
                            <Input type="number" {...register("goal_calories")} />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Protein (g)</Label>
                                <Input type="number" {...register("goal_protein")} />
                            </div>
                            <div className="space-y-2">
                                <Label>Carbs (g)</Label>
                                <Input type="number" {...register("goal_carbs")} />
                            </div>
                            <div className="space-y-2">
                                <Label>Fat (g)</Label>
                                <Input type="number" {...register("goal_fat")} />
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button type="submit" className="w-full" disabled={mutation.isPending}>
                                {mutation.isPending ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : success ? <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> : <Save className="mr-2 h-4 w-4" />}
                                {success ? "Saved!" : "Save Changes"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </form>

            <Button variant="danger" className="w-full" onClick={() => {
                // Sign out logic could go here
                // For now just refresh
                window.location.reload()
            }}>
                Sign Out
            </Button>
        </div>
    )
}
