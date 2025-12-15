"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeft, Car, Fuel, Wrench, AlertTriangle, Calendar, Plus, Trash2, MapPin, DollarSign, CheckCircle2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import Link from "next/link"
import React from "react"

export default function VehicleDetailPage(props: { params: Promise<{ slug: string }> }) {
    const params = React.use(props.params);
    const router = useRouter()
    const queryClient = useQueryClient()
    const [isAddLogOpen, setIsAddLogOpen] = useState(false)
    const [isAddReminderOpen, setIsAddReminderOpen] = useState(false)

    const { data: vehicle, isLoading } = useQuery({
        queryKey: ['vehicle', params.slug],
        queryFn: async () => {
            const res = await fetch(`/api/vehicles/${params.slug}`)
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`/api/vehicles/${params.slug}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            router.push('/vehicles')
        }
    })

    if (isLoading) return <div className="p-8 text-center">Loading...</div>
    if (!vehicle) return <div className="p-8 text-center">Vehicle not found</div>

    const logs = vehicle.logs?.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()) || []
    const reminders = vehicle.reminders?.sort((a: any, b: any) => {
        // Sort by due date or urgency
        return 0
    }) || []

    return (
        <div className="space-y-8 pb-24">
            {/* Header */}
            <div>
                <Link href="/vehicles" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-4 transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Fleet
                </Link>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-gradient-to-br from-red-500 to-orange-500 rounded-3xl text-white shadow-2xl shadow-red-500/20">
                            <Car className="h-8 w-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">{vehicle.name}</h1>
                            <p className="text-muted-foreground">{vehicle.year} {vehicle.make} {vehicle.model} • {vehicle.license_plate}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex flex-col items-end mr-4">
                            <span className="text-sm text-muted-foreground uppercase tracking-wider font-mono">Odometer</span>
                            <span className="text-2xl font-bold font-mono">{vehicle.current_mileage.toLocaleString()} <span className="text-sm text-muted-foreground">{vehicle.mileage_unit}</span></span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => {
                            if (confirm("Delete this vehicle?")) deleteMutation.mutate()
                        }} className="text-muted-foreground hover:text-red-500">
                            <Trash2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Content: History */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <Wrench className="h-5 w-5 text-red-400" /> Service History
                        </h2>
                        <Button size="sm" onClick={() => setIsAddLogOpen(true)} variant="secondary">
                            <Plus className="h-4 w-4 mr-2" /> Log Service
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {logs.length === 0 ? (
                            <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5">
                                <p className="text-muted-foreground">No service history logged yet.</p>
                            </div>
                        ) : (
                            logs.map((log: any) => (
                                <Card key={log.id} className="bg-black/20 border-white/5 hover:bg-white/5 transition-colors">
                                    <div className="p-4 flex items-start gap-4">
                                        <div className={`p-3 rounded-full shrink-0 ${log.type === 'fuel' ? 'bg-green-500/10 text-green-400' :
                                                log.type === 'repair' ? 'bg-red-500/10 text-red-400' :
                                                    'bg-blue-500/10 text-blue-400'
                                            }`}>
                                            {log.type === 'fuel' ? <Fuel className="h-5 w-5" /> :
                                                log.type === 'repair' ? <AlertTriangle className="h-5 w-5" /> :
                                                    <Wrench className="h-5 w-5" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-semibold">{log.title}</h3>
                                                <span className="text-sm text-muted-foreground whitespace-nowrap">{format(new Date(log.date), 'MMM d, yyyy')}</span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                {log.mileage && (
                                                    <span className="flex items-center gap-1">
                                                        <Car className="h-3 w-3" /> {log.mileage.toLocaleString()}
                                                    </span>
                                                )}
                                                {log.cost && (
                                                    <span className="flex items-center gap-1 text-emerald-400">
                                                        <DollarSign className="h-3 w-3" /> {log.cost}
                                                    </span>
                                                )}
                                                {log.location && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" /> {log.location}
                                                    </span>
                                                )}
                                            </div>
                                            {log.notes && (
                                                <p className="text-sm mt-3 text-white/70 bg-white/5 p-2 rounded-lg">{log.notes}</p>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar: Reminders */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-orange-400" /> Upcoming
                        </h2>
                        <Button size="icon" variant="ghost" onClick={() => setIsAddReminderOpen(true)}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>

                    <Card className="bg-gradient-to-br from-orange-500/5 to-transparent border-orange-500/20">
                        <CardContent className="p-4 space-y-4">
                            {reminders.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">No active reminders.</p>
                            ) : (
                                reminders.map((rem: any) => (
                                    <div key={rem.id} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                                        <div className="mt-1">
                                            <div className="h-2 w-2 rounded-full bg-orange-500" />
                                        </div>
                                        <div>
                                            <div className="font-medium text-sm">{rem.title}</div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {rem.due_date && `Due: ${format(new Date(rem.due_date), 'MMM d')}`}
                                                {rem.due_date && rem.due_mileage && ' • '}
                                                {rem.due_mileage && `At ${rem.due_mileage.toLocaleString()}`}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <AddLogDialog open={isAddLogOpen} setOpen={setIsAddLogOpen} vehicleSlug={vehicle.slug} currentMileage={vehicle.current_mileage} />
            <AddReminderDialog open={isAddReminderOpen} setOpen={setIsAddReminderOpen} vehicleSlug={vehicle.slug} />
        </div>
    )
}

function AddLogDialog({ open, setOpen, vehicleSlug, currentMileage }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset, setValue } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/vehicles/${vehicleSlug}/logs`, {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vehicle', vehicleSlug] })
            setOpen(false)
            reset()
        }
    })

    const onSubmit = (data: any) => {
        mutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Log Service / Activity</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Type</Label>
                        <select
                            {...register("type")}
                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                        >
                            <option value="maint">Maintenance</option>
                            <option value="repair">Repair</option>
                            <option value="fuel">Refuel</option>
                            <option value="inspection">Inspection</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input {...register("title", { required: true })} placeholder="e.g. Oil Change" autoFocus />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input type="date" {...register("date")} defaultValue={new Date().toISOString().split('T')[0]} />
                        </div>
                        <div className="space-y-2">
                            <Label>Cost</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                                <Input type="number" step="0.01" className="pl-7" {...register("cost")} placeholder="0.00" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Mileage at Service</Label>
                            <Input type="number" {...register("mileage")} defaultValue={currentMileage} />
                        </div>
                        <div className="space-y-2">
                            <Label>Location</Label>
                            <Input {...register("location")} placeholder="Shop Name" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Notes</Label>
                        <Input {...register("notes")} placeholder="Details..." />
                    </div>

                    <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={mutation.isPending}>
                        Save Log
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function AddReminderDialog({ open, setOpen, vehicleSlug }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/vehicles/${vehicleSlug}/reminders`, {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vehicle', vehicleSlug] })
            setOpen(false)
            reset()
        }
    })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Reminder</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input {...register("title", { required: true })} placeholder="e.g. Next Oil Change" autoFocus />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Due Date</Label>
                            <Input type="date" {...register("due_date")} />
                        </div>
                        <div className="space-y-2">
                            <Label>Due Mileage</Label>
                            <Input type="number" {...register("due_mileage")} placeholder="e.g. 50000" />
                        </div>
                    </div>

                    <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white" disabled={mutation.isPending}>
                        Set Reminder
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
