
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getIcon } from "@/lib/icons";
import { Button } from "@/components/bespoke/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/bespoke/Card";
import { Input } from "@/components/bespoke/Input";
import { Label } from "@/components/bespoke/Label";
import { Plus, X, Calendar, Edit2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Types
type FieldType = "text" | "number" | "select" | "date" | "checkbox" | "rating";

interface FrameField {
    id: string;
    name: string;
    type: FieldType;
    options?: string[]; // Array of strings if parsed
    required: boolean;
}

interface FrameData {
    id: string;
    name: string;
    description: string;
    icon: string;
    fields: FrameField[];
}

interface FrameEntry {
    id: string;
    created_at: string;
    data: Record<string, any>;
}

export default function CustomFramePage() {
    const params = useParams(); // params.slug
    const queryClient = useQueryClient();
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [formData, setFormData] = useState<Record<string, any>>({});

    // Fetch Frame Definition
    const { data: frame, isLoading: isFrameLoading } = useQuery<FrameData>({
        queryKey: ["frame", params.slug],
        queryFn: async () => {
            const res = await fetch(`/api/frames/${params.slug}`);
            if (!res.ok) throw new Error("Frame not found");
            const data = await res.json();
            // Parse options if stored as comma separated string in DB, but my builder saved as array? 
            // Wait, my builder saved as array in POST but API might return it as is.
            // Let's assume it's array.
            return data;
        },
    });

    // Fetch Entries
    const { data: entries, isLoading: isEntriesLoading } = useQuery<FrameEntry[]>({
        queryKey: ["frame-entries", params.slug],
        queryFn: async () => {
            const res = await fetch(`/api/frames/${params.slug}/entries`);
            if (!res.ok) throw new Error("Failed to fetch entries");
            return res.json();
        },
        enabled: !!frame,
    });

    const addEntry = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`/api/frames/${params.slug}/entries`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ data }),
            });
            if (!res.ok) throw new Error("Failed to add entry");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["frame-entries", params.slug] });
            setIsAddOpen(false);
            setFormData({});
        },
    });

    const deleteFrame = useMutation({
        mutationFn: async () => {
            const res = await fetch(`/api/frames/${params.slug}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete frame");
            return res.json();
        },
        onSuccess: () => {
            // Redirect to home
            window.location.href = "/";
        },
    });

    if (isFrameLoading) {
        return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading frame...</div>;
    }

    if (!frame) {
        return <div className="p-8 text-center text-muted-foreground">Frame not found.</div>;
    }

    const Icon = getIcon(frame.icon);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addEntry.mutate(formData);
    };

    const handleInputChange = (fieldId: string, value: any) => {
        setFormData(prev => ({ ...prev, [fieldId]: value }));
    };

    return (
        <div className="min-h-screen p-6 pb-24 md:pl-72 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-white/10 text-primary">
                        <Icon className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">{frame.name}</h1>
                        <p className="text-muted-foreground">{frame.description || "Custom Tracker"}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => {
                            if (confirm("Are you sure you want to delete this frame and all its data?")) {
                                deleteFrame.mutate();
                            }
                        }}
                    >
                        <Trash2 className="h-5 w-5" />
                    </Button>
                    <Button onClick={() => setIsAddOpen(true)} className="gap-2 bg-primary text-primary-foreground hover:opacity-90">
                        <Plus className="h-4 w-4" /> Add Entry
                    </Button>
                </div>
            </div>

            {/* Add Entry Form (Inline or Modal, using Inline Card for simplicity) */}
            <AnimatePresence>
                {isAddOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <Card className="glass-panel border-l-4 border-l-primary mb-8">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>New Entry</CardTitle>
                                <Button variant="ghost" size="icon" onClick={() => setIsAddOpen(false)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {frame.fields.map((field) => (
                                            <div key={field.id} className="space-y-2">
                                                <Label>{field.name}</Label>
                                                {field.type === "text" && (
                                                    <Input
                                                        value={formData[field.id] || ""}
                                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                        required={field.required}
                                                        className="glass-input"
                                                    />
                                                )}
                                                {field.type === "number" && (
                                                    <Input
                                                        type="number"
                                                        value={formData[field.id] || ""}
                                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                        required={field.required}
                                                        className="glass-input"
                                                    />
                                                )}
                                                {field.type === "select" && (
                                                    <select
                                                        value={formData[field.id] || ""}
                                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                        required={field.required}
                                                        className="w-full h-10 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                                    >
                                                        <option value="">Select...</option>
                                                        {Array.isArray(field.options) && field.options.map((opt) => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                )}
                                                {field.type === "date" && (
                                                    <Input
                                                        type="date"
                                                        value={formData[field.id] || ""}
                                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                        required={field.required}
                                                        className="glass-input"
                                                    />
                                                )}
                                                {field.type === "checkbox" && (
                                                    <div className="flex items-center h-10">
                                                        <input
                                                            type="checkbox"
                                                            checked={!!formData[field.id]}
                                                            onChange={(e) => handleInputChange(field.id, e.target.checked)}
                                                            className="h-5 w-5 rounded border-white/10 bg-black/20 text-primary focus:ring-primary/20"
                                                        />
                                                        <span className="ml-2 text-sm text-muted-foreground">Yes</span>
                                                    </div>
                                                )}
                                                {field.type === "rating" && (
                                                    <div className="flex gap-1 h-10 items-center">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                onClick={() => handleInputChange(field.id, star)}
                                                                className={cn(
                                                                    "p-1 rounded-full transition-colors",
                                                                    (formData[field.id] || 0) >= star ? "text-yellow-400" : "text-muted-foreground/30"
                                                                )}
                                                            >
                                                                <StarIcon className="h-6 w-6 fill-current" />
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end gap-3 mt-4">
                                        <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                                        <Button type="submit" disabled={addEntry.isPending} className="bg-primary text-primary-foreground">
                                            {addEntry.isPending ? "Saving..." : "Save Entry"}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Entries List */}
            <div className="space-y-4">
                {isEntriesLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 rounded-xl bg-white/5 animate-pulse" />
                        ))}
                    </div>
                ) : entries?.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-white/10 rounded-xl">
                        <p>No entries yet.</p>
                        <Button variant="ghost" onClick={() => setIsAddOpen(true)} className="text-primary hover:text-primary/80">
                            Add your first entry
                        </Button>
                    </div>
                ) : (
                    entries?.map((entry) => (
                        <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-panel p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between group hover:bg-white/10 transition-colors"
                        >
                            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                                <div className="col-span-2 md:col-span-1 flex items-center gap-2 text-muted-foreground text-sm">
                                    <Calendar className="h-4 w-4" />
                                    {format(new Date(entry.created_at), "PPP p")}
                                </div>
                                {frame.fields.map((field) => {
                                    // Only show first few fields in list view to avoid clutter? 
                                    // Or show all in a grid if fitting.
                                    // Let's show all for now, assuming users won't add 50 fields.
                                    const value = entry.data[field.id];
                                    if (value === undefined || value === null || value === "") return null;

                                    return (
                                        <div key={field.id} className="flex flex-col">
                                            <span className="text-xs text-muted-foreground">{field.name}</span>
                                            <span className="font-medium truncate">
                                                {field.type === 'checkbox' ? (value ? 'Yes' : 'No') :
                                                    field.type === 'date' ? format(new Date(value), 'PPP') :
                                                        field.type === 'rating' ? `${value}/5` :
                                                            String(value)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}

function StarIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    )
}
