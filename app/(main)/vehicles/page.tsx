"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Car, Wrench, AlertCircle, ArrowRight, Gauge, FileText } from "lucide-react"
import { useForm } from "react-hook-form"
import { format } from "date-fns"
import Link from "next/link"

export default function VehiclesPage() {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const queryClient = useQueryClient()

    const { data: vehicles, isLoading } = useQuery({
        queryKey: ['vehicles'],
        queryFn: async () => {
            const res = await fetch('/api/vehicles')
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-red-200 to-orange-200 bg-clip-text text-transparent">Vehicles</h1>
                    <p className="text-muted-foreground">Manage your fleet and maintenance</p>
                </div>
                <Button onClick={() => setIsAddOpen(true)} className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white border-0">
                    <Plus className="mr-2 h-4 w-4" /> Add Vehicle
                </Button>
            </div>

            {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2">
                    {[1, 2].map(i => (
                        <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
                    ))}
                </div>
            ) : vehicles?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                    <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
                        <Car className="h-8 w-8 text-red-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No vehicles added</h3>
                    <p className="text-muted-foreground mb-6 text-center max-w-sm">Track mileage, maintenance, and service history for your cars or bikes.</p>
                    <Button onClick={() => setIsAddOpen(true)} variant="secondary">
                        Add Your First Vehicle
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {vehicles.map((vehicle: any) => (
                        <Link href={`/vehicles/${vehicle.slug}`} key={vehicle.id}>
                            <Card hoverEffect className="h-full border-red-500/20 bg-gradient-to-br from-red-500/5 to-transparent group cursor-pointer hover:bg-white/5">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-6">
                                        <div className="p-3 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl text-white shadow-lg shadow-red-500/20">
                                            <Car className="h-6 w-6" />
                                        </div>
                                        {vehicle.image_url && (
                                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                                                <img src={vehicle.image_url} alt={vehicle.name} className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold mb-1 group-hover:text-red-300 transition-colors">{vehicle.name}</h3>
                                    <p className="text-muted-foreground text-sm mb-6">
                                        {vehicle.year} {vehicle.make} {vehicle.model}
                                    </p>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="flex items-center gap-2 text-sm text-neutral-300">
                                            <Gauge className="h-4 w-4 text-neutral-500" />
                                            <span>{vehicle.current_mileage.toLocaleString()} {vehicle.mileage_unit}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-neutral-300">
                                            <FileText className="h-4 w-4 text-neutral-500" />
                                            <span>{vehicle.vin || "No VIN"}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center text-sm font-medium text-red-300 group-hover:translate-x-1 transition-transform">
                                        View Details <ArrowRight className="ml-2 h-4 w-4" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            <AddVehicleDialog open={isAddOpen} setOpen={setIsAddOpen} />
        </div>
    )
}

function AddVehicleDialog({ open, setOpen }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/vehicles', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vehicles'] })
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
                    <DialogTitle>Add New Vehicle</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Nickname</Label>
                        <Input {...register("name", { required: true })} placeholder="e.g. Daily Driver" autoFocus />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Make</Label>
                            <Input {...register("make")} placeholder="Toyota" />
                        </div>
                        <div className="space-y-2">
                            <Label>Model</Label>
                            <Input {...register("model")} placeholder="Camry" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Year</Label>
                            <Input type="number" {...register("year")} placeholder="2020" />
                        </div>
                        <div className="space-y-2">
                            <Label>License Plate</Label>
                            <Input {...register("license_plate")} placeholder="ABC-123" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>VIN</Label>
                        <Input {...register("vin")} placeholder="Vehicle Identification Number" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Current Mileage</Label>
                            <Input type="number" {...register("current_mileage")} placeholder="0" />
                        </div>
                        <div className="space-y-2">
                            <Label>Unit</Label>
                            <select
                                {...register("mileage_unit")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="km">Kilometers (km)</option>
                                <option value="mi">Miles (mi)</option>
                            </select>
                        </div>
                    </div>

                    <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={mutation.isPending}>
                        {mutation.isPending ? "Adding..." : "Add Vehicle"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
