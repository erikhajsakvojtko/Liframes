"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Button } from "@/components/bespoke/Button"
import { Plus, Search, User, Clock, Cake, X } from "lucide-react"
import { format } from "date-fns"
import { Label } from "@/components/bespoke/Label"
import { useForm } from "react-hook-form"

export default function PeoplePage() {
    const [search, setSearch] = useState("")
    const [isAddOpen, setIsAddOpen] = useState(false)
    const queryClient = useQueryClient()

    const { data: contacts, isLoading: loadingContacts } = useQuery({
        queryKey: ['contacts', search],
        queryFn: async () => {
            const params = new URLSearchParams()
            if (search) params.append('search', search)
            const res = await fetch(`/api/contacts?${params}`)
            if (!res.ok) throw new Error('Failed to fetch contacts')
            return res.json()
        }
    })

    const { data: events, isLoading: loadingEvents } = useQuery({
        queryKey: ['events'],
        queryFn: async () => {
            const res = await fetch('/api/events')
            if (!res.ok) throw new Error('Failed to fetch events')
            return res.json()
        }
    })

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">People</h1>
                <Button
                    onClick={() => setIsAddOpen(!isAddOpen)}
                    variant={isAddOpen ? "secondary" : "primary"}
                >
                    {isAddOpen ? "Cancel" : <><Plus className="mr-2 h-4 w-4" /> Add Contact</>}
                </Button>
            </div>

            {/* Inline Add Contact Form */}
            {isAddOpen && (
                <AddContactForm onSuccess={() => setIsAddOpen(false)} />
            )}

            {/* Upcoming Events Section */}
            {events && events.length > 0 && (
                <div className="space-y-3">
                    <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Upcoming</h2>
                    <div className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">
                        {events.slice(0, 5).map((event: any) => (
                            <Card key={event.id} className="min-w-[200px] snap-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
                                <CardContent className="p-4 flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <div className="p-2 bg-indigo-500/20 rounded-full text-indigo-300">
                                            {event.category === 'birthday' ? <Cake className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                                        </div>
                                        <span className="text-xs font-medium bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-full">{format(new Date(event.nextDate), "MMM d")}</span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm truncate">{event.title}</p>
                                        <p className="text-xs text-muted-foreground">{event.contactName && `with ${event.contactName}`}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Contacts List */}
            <div className="space-y-4">
                <div className="relative">
                    <Input
                        placeholder="Search contacts..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        icon={<Search className="h-4 w-4" />}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {loadingContacts ? (
                        <p>Loading...</p>
                    ) : contacts?.map((contact: any) => (
                        <Link href={`/people/${contact.id}`} key={contact.id}>
                            <Card hoverEffect className="h-full border-white/10">
                                <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-pink-500/20">
                                        {contact.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold truncate w-full">{contact.name}</h3>
                                        <p className="text-xs text-muted-foreground">{contact.relationship || "Contact"}</p>
                                    </div>
                                    {contact.last_contact && (
                                        <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
                                            <Clock className="h-3 w-3" />
                                            {format(new Date(contact.last_contact), "MMM d")}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {contacts?.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        <User className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No contacts found.</p>
                        <Button variant="ghost" onClick={() => setIsAddOpen(true)} className="mt-2 text-primary">Add your first contact</Button>
                    </div>
                )}
            </div>
        </div>
    )
}

function AddContactForm({ onSuccess }: { onSuccess: () => void }) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset } = useForm()

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/contacts', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
            queryClient.invalidateQueries({ queryKey: ['events'] })
            onSuccess()
            reset()
        }
    })

    const onSubmit = (data: any) => {
        mutation.mutate(data)
    }

    return (
        <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
                <CardTitle>Add New Contact</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input {...register("name", { required: true })} placeholder="Full Name" />
                        </div>
                        <div className="space-y-2">
                            <Label>Relationship</Label>
                            <Input {...register("relationship")} placeholder="e.g. Friend" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Birthday (Optional)</Label>
                        <Input type="date" {...register("birthday")} />
                        <p className="text-[10px] text-muted-foreground">We'll automatically add a recurring reminder.</p>
                    </div>
                    <div className="space-y-2">
                        <Label>Initial Note</Label>
                        <Input {...register("notes")} placeholder="e.g. Met at the conference" />
                    </div>

                    <Button type="submit" className="w-full" disabled={mutation.isPending}>
                        {mutation.isPending ? "Adding..." : "Add Contact"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
