"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Phone, Mail, MapPin, Calendar, Gift, Plus, Trash2, Edit2, Clock } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useForm } from "react-hook-form"

export default function ContactDetailPage() {
    const params = useParams()
    const router = useRouter()
    const id = params.id as string
    const queryClient = useQueryClient()
    const [isEditOpen, setIsEditOpen] = useState(false)

    // Tag Input State
    const [newInterest, setNewInterest] = useState("")

    const { data: contact, isLoading } = useQuery({
        queryKey: ['contact', id],
        queryFn: async () => {
            const res = await fetch(`/api/contacts/${id}`)
            if (!res.ok) throw new Error('Failed')
            return res.json()
        }
    })

    const updateMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/contacts/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed to update')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contact', id] })
            setIsEditOpen(false)
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
            router.push('/people')
        }
    })

    const handleAddInterest = () => {
        if (!newInterest.trim()) return
        const updatedInterests = [...(contact.interests || []), newInterest]
        updateMutation.mutate({ interests: updatedInterests })
        setNewInterest("")
    }

    const handleRemoveInterest = (interest: string) => {
        const updatedInterests = contact.interests.filter((i: string) => i !== interest)
        updateMutation.mutate({ interests: updatedInterests })
    }

    if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>
    if (!contact) return <div className="p-8 text-center">Contact not found</div>

    return (
        <div className="space-y-6 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" asChild className="-ml-2">
                    <Link href="/people"><ArrowLeft className="h-5 w-5" /></Link>
                </Button>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setIsEditOpen(true)}>
                        <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                        if (confirm("Delete this contact?")) deleteMutation.mutate()
                    }}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Profile Card */}
            <div className="flex flex-col items-center text-center space-y-4">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-2xl shadow-indigo-500/20">
                    {contact.name.charAt(0)}
                </div>
                <div>
                    <h1 className="text-2xl font-bold">{contact.name}</h1>
                    <p className="text-muted-foreground text-sm">{contact.relationship}</p>
                </div>

                <div className="flex gap-3 w-full max-w-xs justify-center pt-2">
                    <Button variant="outline" size="icon" className="rounded-full" asChild>
                        <a href={`tel:${contact.phone}`}><Phone className="h-4 w-4" /></a>
                    </Button>
                    <Button variant="outline" size="icon" className="rounded-full" asChild>
                        <a href={`mailto:${contact.email}`}><Mail className="h-4 w-4" /></a>
                    </Button>
                    <Button variant="outline" size="icon" className="rounded-full">
                        <MapPin className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Info Sections */}
            <div className="space-y-4">
                <Card className="bg-white/5 dark:bg-black/20 backdrop-blur-xl border border-white/10">
                    <CardContent className="p-4 space-y-4">
                        {contact.birthday && (
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-pink-500/10 rounded-lg text-pink-400">
                                    <Calendar className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Birthday</p>
                                    <p className="font-medium">{format(new Date(contact.birthday), "MMMM d, yyyy")}</p>
                                </div>
                            </div>
                        )}
                        {contact.notes && (
                            <>
                                <Separator className="bg-white/10" />
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Notes</p>
                                    <p className="text-sm leading-relaxed text-foreground/90">{contact.notes}</p>
                                </div>
                            </>
                        )}
                        {contact.last_contact && (
                            <>
                                <Separator className="bg-white/10" />
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span>Last contacted: {format(new Date(contact.last_contact), "MMM d, yyyy h:mm a")}</span>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Interests & Gifts */}
                <Card className="bg-white/5 dark:bg-black/20 backdrop-blur-xl border border-white/10">
                    <CardContent className="p-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Gift className="h-4 w-4 text-purple-400" />
                                <h3 className="font-medium text-sm">Interests & Gift Ideas</h3>
                            </div>
                            <Button size="sm" variant="secondary" onClick={() => {
                                updateMutation.mutate({ last_contact: new Date().toISOString() })
                            }}>
                                Log Interaction
                            </Button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {contact.interests?.map((interest: string) => (
                                <Badge key={interest} variant="secondary" className="pl-3 pr-1 py-1 gap-1">
                                    {interest}
                                    <button onClick={() => handleRemoveInterest(interest)} className="hover:text-destructive transition-colors p-0.5"><Trash2 className="h-3 w-3" /></button>
                                </Badge>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <Input
                                placeholder="Add interest..."
                                value={newInterest}
                                onChange={(e) => setNewInterest(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddInterest()}
                                className="h-8 text-sm"
                            />
                            <Button size="sm" variant="ghost" onClick={handleAddInterest}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <EditContactDialog open={isEditOpen} setOpen={setIsEditOpen} contact={contact} updateMutation={updateMutation} />
        </div>
    )
}

function EditContactDialog({ open, setOpen, contact, updateMutation }: any) {
    const { register, handleSubmit } = useForm({
        defaultValues: contact
    })

    const onSubmit = (data: any) => {
        updateMutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Contact</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input {...register("name")} />
                        </div>
                        <div className="space-y-2">
                            <Label>Relationship</Label>
                            <Input {...register("relationship")} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input {...register("email")} />
                    </div>
                    <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input {...register("phone")} />
                    </div>
                    <div className="space-y-2">
                        <Label>Notes</Label>
                        <Textarea {...register("notes")} />
                    </div>

                    <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
                        Save Changes
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
