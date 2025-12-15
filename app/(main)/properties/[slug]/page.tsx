"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeft, Home, FileText, CheckSquare, Plus, Trash2, MapPin, DollarSign, Calendar, Shield, Landmark } from "lucide-react"
import { useForm } from "react-hook-form"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import Link from "next/link"
import React from "react"

export default function PropertyDetailPage(props: { params: Promise<{ slug: string }> }) {
    const params = React.use(props.params);
    const router = useRouter()
    const queryClient = useQueryClient()
    const [isAddDetailOpen, setIsAddDetailOpen] = useState(false)
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false)

    const { data: property, isLoading } = useQuery({
        queryKey: ['property', params.slug],
        queryFn: async () => {
            const res = await fetch(`/api/properties/${params.slug}`)
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`/api/properties/${params.slug}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            router.push('/properties')
        }
    })

    if (isLoading) return <div className="p-8 text-center">Loading...</div>
    if (!property) return <div className="p-8 text-center">Property not found</div>

    const details = property.details || []
    const tasks = property.tasks?.sort((a: any, b: any) => {
        // Sort by due date (nulls last)
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    }) || []

    return (
        <div className="space-y-8 pb-24">
            {/* Header */}
            <div>
                <Link href="/properties" className="inline-flex items-center text-sm text-muted-foreground hover:text-white mb-4 transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Portfolio
                </Link>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-3xl text-white shadow-2xl shadow-teal-500/20">
                            <Home className="h-8 w-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">{property.name}</h1>
                            <p className="text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {property.address}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex flex-col items-end mr-4">
                            <span className="text-sm text-muted-foreground uppercase tracking-wider font-mono">Current Value</span>
                            <span className="text-2xl font-bold font-mono text-emerald-400">${property.current_value?.toLocaleString() || "0"}</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => {
                            if (confirm("Delete this property?")) deleteMutation.mutate()
                        }} className="text-muted-foreground hover:text-red-500">
                            <Trash2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Content: Tasks */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <CheckSquare className="h-5 w-5 text-teal-400" /> Tasks & Renovations
                        </h2>
                        <Button size="sm" onClick={() => setIsAddTaskOpen(true)} variant="secondary">
                            <Plus className="h-4 w-4 mr-2" /> Add Task
                        </Button>
                    </div>

                    <div className="space-y-3">
                        {tasks.length === 0 ? (
                            <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5">
                                <p className="text-muted-foreground">No tasks or renovations planned.</p>
                            </div>
                        ) : (
                            tasks.map((task: any) => (
                                <Card key={task.id} className="bg-black/20 border-white/5 hover:bg-white/5 transition-colors group">
                                    <div className="p-4 flex items-start gap-4">
                                        <div className={`mt-1 h-5 w-5 rounded border ${task.status === 'completed' ? 'bg-teal-500 border-teal-500' : 'border-white/20'
                                            } flex items-center justify-center cursor-pointer hover:border-teal-400 transition-colors`}>
                                            {task.status === 'completed' && <CheckSquare className="h-3 w-3 text-black" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h3 className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                                                    {task.title}
                                                </h3>
                                                <span className={`text-xs px-2 py-1 rounded-full ${task.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                                                        task.priority === 'low' ? 'bg-blue-500/20 text-blue-300' :
                                                            'bg-white/10 text-muted-foreground'
                                                    }`}>
                                                    {task.priority}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                {task.due_date && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" /> {format(new Date(task.due_date), 'MMM d')}
                                                    </span>
                                                )}
                                                {task.estimated_cost && (
                                                    <span className="flex items-center gap-1 text-emerald-400/80">
                                                        <DollarSign className="h-3 w-3" /> Est. {task.estimated_cost.toLocaleString()}
                                                    </span>
                                                )}
                                                {task.category && (
                                                    <span className="capitalize px-2 py-0.5 bg-white/5 rounded text-xs">{task.category}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar: Details */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <FileText className="h-5 w-5 text-indigo-400" /> Details
                        </h2>
                        <Button size="icon" variant="ghost" onClick={() => setIsAddDetailOpen(true)}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {details.map((detail: any) => (
                            <Card key={detail.id} className="bg-gradient-to-br from-indigo-500/5 to-transparent border-indigo-500/20">
                                <CardContent className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            {detail.type === 'insurance' ? <Shield className="h-4 w-4 text-indigo-400" /> :
                                                detail.type === 'mortgage' ? <Landmark className="h-4 w-4 text-indigo-400" /> :
                                                    <FileText className="h-4 w-4 text-indigo-400" />}
                                            <span className="font-medium capitalize text-indigo-200">{detail.type}</span>
                                        </div>
                                        {detail.cost && (
                                            <span className="font-mono text-sm font-bold">${detail.cost}/{detail.billing_cycle === 'monthly' ? 'mo' : 'yr'}</span>
                                        )}
                                    </div>
                                    <div className="text-sm text-muted-foreground space-y-1">
                                        {detail.provider && <div>Provider: <span className="text-white">{detail.provider}</span></div>}
                                        {detail.account_number && <div className="text-xs">Acct: •••• {detail.account_number.slice(-4)}</div>}
                                        {detail.interest_rate && <div>Rate: {detail.interest_rate}%</div>}
                                        {detail.end_date && <div className="text-orange-300/80 text-xs mt-2">Ends: {format(new Date(detail.end_date), 'MMM yyyy')}</div>}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        {details.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4 bg-white/5 rounded-xl border border-dashed border-white/10">
                                Add mortgage, insurance, or tax info.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <AddDetailDialog open={isAddDetailOpen} setOpen={setIsAddDetailOpen} propertySlug={property.slug} />
            <AddTaskDialog open={isAddTaskOpen} setOpen={setIsAddTaskOpen} propertySlug={property.slug} />
        </div>
    )
}

function AddDetailDialog({ open, setOpen, propertySlug }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/properties/${propertySlug}/details`, {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['property', propertySlug] })
            setOpen(false)
            reset()
        }
    })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Property Detail</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Type</Label>
                        <select
                            {...register("type")}
                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                        >
                            <option value="mortgage">Mortgage</option>
                            <option value="insurance">Insurance</option>
                            <option value="tax">Property Tax</option>
                            <option value="utility">Utility</option>
                            <option value="spec">Other specification</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label>Provider / Bank</Label>
                        <Input {...register("provider")} placeholder="e.g. State Farm" autoFocus />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Cost</Label>
                            <Input type="number" step="0.01" {...register("cost")} placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                            <Label>Cycle</Label>
                            <select
                                {...register("billing_cycle")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Account Number</Label>
                        <Input {...register("account_number")} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Rate (%)</Label>
                            <Input type="number" step="0.001" {...register("interest_rate")} placeholder="3.5" />
                        </div>
                        <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input type="date" {...register("end_date")} />
                        </div>
                    </div>

                    <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" disabled={mutation.isPending}>
                        Save Details
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function AddTaskDialog({ open, setOpen, propertySlug }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/properties/${propertySlug}/tasks`, {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['property', propertySlug] })
            setOpen(false)
            reset()
        }
    })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Task / Renovation</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Title</Label>
                        <Input {...register("title", { required: true })} placeholder="e.g. Kitchen Remodel" autoFocus />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <select
                                {...register("category")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="renovation">Renovation</option>
                                <option value="maintenance">Maintenance</option>
                                <option value="chore">Chore</option>
                                <option value="purchase">Purchase</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <select
                                {...register("priority")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="low">Low</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Est. Cost</Label>
                            <Input type="number" step="0.01" {...register("estimated_cost")} placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                            <Label>Due Date</Label>
                            <Input type="date" {...register("due_date")} />
                        </div>
                    </div>

                    <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white" disabled={mutation.isPending}>
                        Add Task
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
