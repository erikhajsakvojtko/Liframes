
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/bespoke/Button";
import { Input } from "@/components/bespoke/Input";
import { Label } from "@/components/bespoke/Label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/bespoke/Card";
import {
    Activity, Book, Camera, Calendar, CheckSquare, Circle, Cloud, Code, Coffee, Database,
    File, Film, Flag, Folder, Heart, Home, Image as ImageIcon, Layers, Layout, List, Lock,
    Mail, Map, Mic, Music, Paperclip, Phone, PieChart, Play, Plus, Power, Printer, Radio,
    Save, Search, Settings, Share, Shield, ShoppingCart, Smile, Star, Table, Tag,
    Terminal, Trash, Truck, Tv, Upload, User, Video, Watch, Wifi, Zap, Hexagon, Cross,
    CreditCard, Dumbbell, Utensils
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const ICONS = {
    Activity, Book, Camera, Calendar, CheckSquare, Circle, Cloud, Code, Coffee, Database,
    File, Film, Flag, Folder, Heart, Home, ImageIcon, Layers, Layout, List, Lock,
    Mail, Map, Mic, Music, Paperclip, Phone, PieChart, Play, Plus, Power, Printer, Radio,
    Save, Search, Settings, Share, Shield, ShoppingCart, Smile, Star, Table, Tag,
    Terminal, Trash, Truck, Tv, Upload, User, Video, Watch, Wifi, Zap, Hexagon, Cross,
    CreditCard, Dumbbell, Utensils
};

type FieldType = "text" | "number" | "select" | "date" | "checkbox" | "rating";

interface FrameField {
    id: string;
    name: string;
    type: FieldType;
    options?: string; // Comma separated for select
    required: boolean;
}

export default function NewFramePage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [name, setName] = useState("");
    const [selectedIcon, setSelectedIcon] = useState("Activity");
    const [fields, setFields] = useState<FrameField[]>([]);
    const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);

    const createFrame = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/frames", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to create frame");
            return res.json();
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["frames"] });
            router.push(`/frames/${data.slug}`);
        },
    });

    const addField = () => {
        setFields([
            ...fields,
            {
                id: Math.random().toString(36).substring(7),
                name: "",
                type: "text",
                required: false,
            },
        ]);
    };

    const removeField = (id: string) => {
        setFields(fields.filter((f) => f.id !== id));
    };

    const updateField = (id: string, key: keyof FrameField, value: any) => {
        setFields(fields.map((f) => (f.id === id ? { ...f, [key]: value } : f)));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;

        createFrame.mutate({
            name,
            icon: selectedIcon,
            fields: fields.map(f => ({
                ...f,
                options: f.type === 'select' && f.options ? f.options.split(',').map(s => s.trim()) : undefined
            }))
        });
    };

    const SelectedIconComp = ICONS[selectedIcon as keyof typeof ICONS];

    return (
        <div className="min-h-screen p-6 pb-24 md:pl-72 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
                        Create New Frame
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Design a custom tracker for anything you want to measure.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
                {/* Basic Info */}
                <Card className="glass-panel">
                    <CardHeader>
                        <CardTitle>Basic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Frame Name</Label>
                            <Input
                                placeholder="e.g. Daily Habits, Movie Collection..."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="glass-input text-lg font-medium"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Icon</Label>
                            <div className="relative">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="w-full justify-start gap-3 h-12 glass-input border-white/10"
                                    onClick={() => setIsIconPickerOpen(!isIconPickerOpen)}
                                >
                                    <div className="p-1 rounded bg-primary/20 text-primary">
                                        <SelectedIconComp className="h-5 w-5" />
                                    </div>
                                    <span className="flex-1 text-left">{selectedIcon}</span>
                                </Button>

                                <AnimatePresence>
                                    {isIconPickerOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute top-14 left-0 right-0 z-50 p-4 rounded-xl glass-panel max-h-60 overflow-y-auto grid grid-cols-6 gap-2"
                                        >
                                            {Object.keys(ICONS).map((iconName) => {
                                                const Icon = ICONS[iconName as keyof typeof ICONS];
                                                return (
                                                    <button
                                                        key={iconName}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedIcon(iconName);
                                                            setIsIconPickerOpen(false);
                                                        }}
                                                        className={cn(
                                                            "p-2 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors",
                                                            selectedIcon === iconName ? "bg-primary/20 text-primary" : "text-muted-foreground"
                                                        )}
                                                        title={iconName}
                                                    >
                                                        <Icon className="h-6 w-6" />
                                                    </button>
                                                );
                                            })}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Fields Builder */}
                <Card className="glass-panel">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Data Fields</CardTitle>
                        <Button type="button" onClick={addField} variant="secondary" size="sm" className="gap-2">
                            <Plus className="h-4 w-4" /> Add Field
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {fields.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-white/10 rounded-xl">
                                <p>No fields defined yet.</p>
                                <p className="text-sm">Add fields to verify what data you want to track.</p>
                            </div>
                        )}

                        <AnimatePresence mode="popLayout">
                            {fields.map((field, index) => (
                                <motion.div
                                    key={field.id}
                                    layout
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 space-y-1">
                                            <Label className="text-xs text-muted-foreground">Field Name</Label>
                                            <Input
                                                value={field.name}
                                                onChange={(e) => updateField(field.id, "name", e.target.value)}
                                                placeholder="e.g. Pages Read"
                                                className="glass-input h-9"
                                            />
                                        </div>
                                        <div className="w-1/3 space-y-1">
                                            <Label className="text-xs text-muted-foreground">Type</Label>
                                            <select
                                                value={field.type}
                                                onChange={(e) => updateField(field.id, "type", e.target.value)}
                                                className="w-full h-9 rounded-md border border-white/10 bg-black/20 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                            >
                                                <option value="text">Text</option>
                                                <option value="number">Number</option>
                                                <option value="select">Select (Dropdown)</option>
                                                <option value="date">Date</option>
                                                <option value="checkbox">Checkbox</option>
                                                <option value="rating">Rating (1-5)</option>
                                            </select>
                                        </div>
                                        <div className="pt-6">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeField(field.id)}
                                                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {field.type === "select" && (
                                        <div className="space-y-1">
                                            <Label className="text-xs text-muted-foreground">Options (comma separated)</Label>
                                            <Input
                                                value={field.options || ""}
                                                onChange={(e) => updateField(field.id, "options", e.target.value)}
                                                placeholder="Option 1, Option 2, Option 3"
                                                className="glass-input h-9"
                                            />
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </CardContent>
                </Card>

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="ghost" onClick={() => router.back()}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={createFrame.isPending || !name || fields.length === 0}
                        className="bg-gradient-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity"
                    >
                        {createFrame.isPending ? "Creating..." : "Create Frame"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
