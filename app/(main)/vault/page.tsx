"use client"

import { useState, useRef } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/bespoke/Button"
import { Card, CardContent } from "@/components/bespoke/Card"
import { Input } from "@/components/bespoke/Input"
import { Label } from "@/components/bespoke/Label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Film, Book, Tv, Trash2, Star, CheckCircle, Clock } from "lucide-react"
import { useForm } from "react-hook-form"
import { cn } from "@/lib/utils"

export default function VaultPage() {
    const [filter, setFilter] = useState("all")
    const [isAddOpen, setIsAddOpen] = useState(false)
    const queryClient = useQueryClient()

    const { data: mediaItems, isLoading } = useQuery({
        queryKey: ['vault'],
        queryFn: async () => {
            const res = await fetch('/api/vault')
            if (!res.ok) throw new Error('Failed to fetch')
            return res.json()
        }
    })

    const filteredItems = mediaItems?.filter((item: any) =>
        filter === "all" ? true : item.type === filter
    )

    const updateMutation = useMutation({
        mutationFn: async ({ id, ...data }: any) => {
            const res = await fetch(`/api/vault/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed to update')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vault'] })
        }
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/vault/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Failed to delete')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vault'] })
        }
    })

    return (
        <div className="space-y-6 pb-24">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">Entertainment Vault</h1>
                    <p className="text-muted-foreground">Track what you watch, read, and play</p>
                </div>
                <Button onClick={() => setIsAddOpen(true)} variant="primary">
                    <Plus className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </div>

            <Tabs defaultValue="all" onValueChange={setFilter} className="w-full">
                <TabsList className="bg-white/5 border border-white/10">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="movie">Movies</TabsTrigger>
                    <TabsTrigger value="show">Shows</TabsTrigger>
                    <TabsTrigger value="book">Books</TabsTrigger>
                </TabsList>
            </Tabs>

            {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading...</div>
            ) : filteredItems?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-white/5 rounded-2xl border border-white/5">
                    <p>No items found.</p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredItems.map((item: any) => (
                        <VaultCard
                            key={item.id}
                            item={item}
                            onUpdate={(data: any) => updateMutation.mutate({ id: item.id, ...data })}
                            onDelete={() => deleteMutation.mutate(item.id)}
                        />
                    ))}
                </div>
            )
            }

            <AddMediaDialog open={isAddOpen} setOpen={setIsAddOpen} />
        </div >
    )
}

function VaultCard({ item, onUpdate, onDelete }: any) {
    const iconMap: any = {
        movie: Film,
        show: Tv,
        book: Book
    }
    const Icon = iconMap[item.type] || Film

    const statusColors: any = {
        todo: "bg-zinc-500",
        in_progress: "bg-blue-500",
        done: "bg-emerald-500"
    }

    return (
        <Card className="group relative overflow-hidden transition-all hover:bg-white/5 border border-white/10 flex flex-col h-full shadow-sm hover:shadow-md">
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <Button size="icon" variant="danger" className="h-8 w-8 rounded-lg shadow-sm" onClick={(e) => {
                    e.stopPropagation()
                    if (confirm("Delete item?")) onDelete()
                }}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex flex-row h-full">
                {/* Poster Image */}
                <div className="w-32 shrink-0 bg-black/40 relative">
                    {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Icon className="h-10 w-10 opacity-20" />
                        </div>
                    )}
                    {/* Status Badge Overlay on Image */}
                    <div className="absolute bottom-0 left-0 right-0 p-1 bg-gradient-to-t from-black/90 to-transparent">
                        <div className={cn("text-[10px] font-bold uppercase text-center py-1 px-1 rounded text-white/90 tracking-wider", statusColors[item.status])}>
                            {item.status.replace('_', ' ')}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-5 flex flex-col min-w-0">
                    <div className="mb-auto">
                        <h3 className="font-bold text-lg leading-tight line-clamp-3 mb-1" title={item.title}>{item.title}</h3>
                        {item.year && <span className="text-sm text-muted-foreground font-medium">{item.year}</span>}
                    </div>

                    {/* Rating */}
                    <div className="flex gap-1 mt-3 mb-4">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                onClick={() => onUpdate({ rating: star })}
                                className={cn("hover:scale-110 transition-transform p-0.5", star <= item.rating ? "text-yellow-400" : "text-zinc-800 hover:text-yellow-400/50")}
                            >
                                <Star className="h-4 w-4 fill-current" />
                            </button>
                        ))}
                    </div>

                    {/* Actions Row */}
                    <div className="grid grid-cols-3 gap-2 mt-auto">
                        <button
                            onClick={() => onUpdate({ status: 'todo' })}
                            className={cn("h-1.5 rounded-full transition-colors", item.status === 'todo' ? "bg-zinc-500" : "bg-zinc-800 hover:bg-zinc-600")}
                            title="To Do"
                        />
                        <button
                            onClick={() => onUpdate({ status: 'in_progress' })}
                            className={cn("h-1.5 rounded-full transition-colors", item.status === 'in_progress' ? "bg-blue-500" : "bg-zinc-800 hover:bg-blue-900")}
                            title="In Progress"
                        />
                        <button
                            onClick={() => onUpdate({ status: 'done' })}
                            className={cn("h-1.5 rounded-full transition-colors", item.status === 'done' ? "bg-emerald-500" : "bg-zinc-800 hover:bg-emerald-900")}
                            title="Done"
                        />
                    </div>
                </div>
            </div>
        </Card>
    )
}

function AddMediaDialog({ open, setOpen }: any) {
    const queryClient = useQueryClient()
    const { register, handleSubmit, reset, setValue, watch } = useForm()
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const type = watch("type", "movie")

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch('/api/vault', {
                method: 'POST',
                body: JSON.stringify(data)
            })
            if (!res.ok) throw new Error('Failed')
            return res.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vault'] })
            setOpen(false)
            reset()
            setSearchResults([])
        }
    })

    const searchTimeout = useRef<NodeJS.Timeout | null>(null)

    const handleSearch = (query: string) => {
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current)
        }

        if (!query || query.length < 3) {
            setSearchResults([])
            setIsSearching(false)
            return
        }

        searchTimeout.current = setTimeout(async () => {
            setIsSearching(true)

            try {
                let url = ""
                if (type === 'book') {
                    url = `/api/vault/search-books?q=${encodeURIComponent(query)}`
                } else {
                    url = `/api/vault/search-tmdb?q=${encodeURIComponent(query)}&type=${type}`
                }

                const res = await fetch(url)
                const data = await res.json()

                if (data.error) {
                    console.error(data.error)
                } else {
                    setSearchResults(data.results || [])
                }
            } catch (e) {
                console.error(e)
            } finally {
                setIsSearching(false)
            }
        }, 500)
    }

    const selectItem = (item: any) => {
        setValue("title", item.title)
        setValue("image_url", item.cover_url)
        setValue("year", item.year)

        if (type === 'book') {
            setValue("notes", `Author: ${item.author}`)
        } else {
            // Movie/Show
            const notes = item.overview ? item.overview : ""
            setValue("notes", notes)
        }

        setSearchResults([])
    }

    const onSubmit = (data: any) => {
        mutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add to Vault</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <input type="hidden" {...register("image_url")} />
                    <input type="hidden" {...register("year")} />

                    <div className="space-y-2">
                        <Label>Type</Label>
                        <select
                            {...register("type")}
                            onChange={(e) => {
                                setValue("type", e.target.value)
                                setSearchResults([])
                            }}
                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                        >
                            <option value="movie">Movie</option>
                            <option value="show">TV Show</option>
                            <option value="book">Book</option>
                        </select>
                    </div>

                    <div className="space-y-2 relative">
                        <Label>Title</Label>
                        <div className="flex gap-2">
                            <Input
                                {...register("title", { required: true })}
                                placeholder={type === 'book' ? "Search book title..." : "Search movie/TV title..."}
                                onChange={(e) => {
                                    handleSearch(e.target.value)
                                }}
                                autoComplete="off"
                            />
                        </div>

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-md border border-white/10 bg-zinc-950 shadow-xl p-1">
                                {searchResults.map((item: any, idx: number) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        className="w-full text-left p-2 hover:bg-white/10 rounded-sm flex items-center gap-3"
                                        onClick={() => selectItem(item)}
                                    >
                                        {item.cover_url ? (
                                            <img src={item.cover_url} className="w-8 h-12 object-cover rounded shadow bg-zinc-800" alt="" />
                                        ) : (
                                            <div className="w-8 h-12 bg-zinc-800 rounded flex items-center justify-center text-[10px] text-muted-foreground">?</div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-sm line-clamp-1">{item.title}</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {type === 'book' ? item.author : (item.year || "Unknown Year")}
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                        {/* Loading State */}
                        {isSearching && (
                            <div className="absolute top-full left-0 right-0 mt-1 p-2 text-xs text-muted-foreground bg-zinc-950 border border-white/10 rounded-md">
                                Searching {type === 'book' ? 'library' : 'database'}...
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <select
                                {...register("status")}
                                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-950"
                            >
                                <option value="todo">To Watch/Read</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Input {...register("notes")} placeholder="Optional thoughts..." />
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={mutation.isPending}>
                        Add Item
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
