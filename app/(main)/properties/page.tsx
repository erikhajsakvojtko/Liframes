"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Home, MapPin, DollarSign, ArrowRight } from "lucide-react"
import { useForm } from "react-hook-form"
import Link from "next/link"

export default function PropertiesPage() {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const queryClient = useQueryClient()

    const { data: properties, isLoading } = useQuery({
        queryKey: ['properties'],
        queryFn: async () => {
            const res = await fetch('/api/properties')
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-200 to-emerald-200 bg-clip-text text-transparent">Properties</h1>
                    <p className="text-muted-foreground">Manage your real estate assets</p>
                </div>
                <Button onClick={() => setIsAddOpen(true)} className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white border-0">
                    <Plus className="mr-2 h-4 w-4" /> Add Property
                </Button>
            </div>

            {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2">
                    {[1, 2].map(i => (
                        <div key={i} className="h-48 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
                    ))}
                </div>
            ) : properties?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                    <div className="h-16 w-16 rounded-full bg-teal-500/10 flex items-center justify-center mb-6">
                        <Home className="h-8 w-8 text-teal-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No properties added</h3>
                    <p className="text-muted-foreground mb-6 text-center max-w-sm">Track insurance, mortgages, and renovations for your home or investments.</p>
                    <Button onClick={() => setIsAddOpen(true)} variant="secondary">
                        Add Your First Property
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {properties.map((property: any) => (
                        <Link href={`/properties/${property.slug}`} key={property.id}>
                            <Card hoverEffect className="h-full border-teal-500/20 bg-gradient-to-br from-teal-500/5 to-transparent group cursor-pointer hover:bg-white/5">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-6">
                                        <div className="p-3 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-2xl text-white shadow-lg shadow-teal-500/20">
                                            <Home className="h-6 w-6" />
                                        </div>
                                        {property.image_url && (
                                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                                                <img src={property.image_url} alt={property.name} className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold mb-1 group-hover:text-teal-300 transition-colors">{property.name}</h3>
                                    <p className="text-muted-foreground text-sm mb-6 flex items-center gap-1">
                                        <MapPin className="h-3 w-3" /> {property.address || "No address"}
                                    </p>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="flex flex-col text-sm text-neutral-300">
                                            <span className="text-neutral-500 text-xs">VALUATION</span>
                                            <span className="font-mono">${property.current_value?.toLocaleString() || "-"}</span>
                                        </div>
                                        <div className="flex flex-col text-sm text-neutral-300">
                                            <span className="text-neutral-500 text-xs">PURCHASED</span>
                                            <span className="font-mono">{property.purchase_price ? `$${property.purchase_price.toLocaleString()}` : "-"}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center text-sm font-medium text-teal-300 group-hover:translate-x-1 transition-transform">
                                        View Details <ArrowRight className="ml-2 h-4 w-4" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            <AddPropertyDialog open={isAddOpen} setOpen={setIsAddOpen} />
        </div>
    )
}

function AddPropertyDialog({ open, setOpen }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/properties', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] })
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
                    <DialogTitle>Add New Property</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Property Name</Label>
                        <Input {...register("name", { required: true })} placeholder="e.g. My Apartment" autoFocus />
                    </div>

                    <div className="space-y-2">
                        <Label>Address</Label>
                        <Input {...register("address")} placeholder="123 Main St, City" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Purchase Price</Label>
                            <Input type="number" {...register("purchase_price")} placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                            <Label>Current Value (Est.)</Label>
                            <Input type="number" {...register("current_value")} placeholder="0.00" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Purchase Date</Label>
                        <Input type="date" {...register("purchase_date")} />
                    </div>

                    <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white" disabled={mutation.isPending}>
                        {mutation.isPending ? "Adding..." : "Add Property"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
