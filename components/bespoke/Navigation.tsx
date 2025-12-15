"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Activity, BarChart2, Users, Settings, Film, CreditCard, PlusCircle, Car } from "lucide-react";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

const items = [
    { href: "/", label: "Home", icon: Home, id: "home" },
    { href: "/track", label: "Track", icon: Activity, id: "track" },
    { href: "/analytics", label: "Analytics", icon: BarChart2, id: "analytics" },
    { href: "/people", label: "People", icon: Users, id: "people" },
    { href: "/vault", label: "Vault", icon: Film, id: "vault" },
    { href: "/finance", label: "Finance", icon: CreditCard, id: "finance" },
    { href: "/vehicles", label: "Vehicles", icon: Car, id: "vehicles" },
    { href: "/properties", label: "Properties", icon: Home, id: "properties" },
    { href: "/settings", label: "Settings", icon: Settings, id: "settings" },
];

export function Navigation() {
    const pathname = usePathname();

    const { data: settings } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const res = await fetch('/api/settings');
            if (!res.ok) return null;
            return res.json();
        },
        staleTime: 1000 * 60 * 5 // 5 minutes
    });

    const { data: frames } = useQuery({
        queryKey: ['frames'],
        queryFn: async () => {
            const res = await fetch('/api/frames');
            if (!res.ok) return [];
            return res.json();
        }
    });

    const enabledFeatures = settings?.enabled_features || ["analytics", "finance", "people", "vault", "track"];

    const filteredItems = items.filter(item => {
        if (item.id === "home" || item.id === "settings") return true; // Always show home and settings
        return enabledFeatures.includes(item.id);
    });

    const customFrameItems = frames?.map((frame: any) => ({
        href: `/frames/${frame.slug}`,
        label: frame.name,
        icon: getIcon(frame.icon),
        id: `frame-${frame.id}`,
        isCustom: true
    })) || [];

    const allItems = [...filteredItems];
    // Insert custom frames before Settings (which is usually last)
    const settingsIndex = allItems.findIndex(i => i.id === "settings");
    if (settingsIndex !== -1) {
        allItems.splice(settingsIndex, 0, ...customFrameItems);
    } else {
        allItems.push(...customFrameItems);
    }



    return (
        <>
            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-6 left-6 right-6 z-50 md:hidden">
                <div className="glass-panel rounded-2xl p-2 flex justify-between items-center backdrop-blur-3xl bg-black/60 border-white/10 overflow-x-auto no-scrollbar">
                    {allItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/" && pathname.startsWith(item.href));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="relative flex-1 flex flex-col items-center justify-center py-2"
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="mobile-nav-pill"
                                        className="absolute inset-0 bg-white/10 rounded-xl"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <span className={cn("relative z-10 transition-colors duration-200", isActive ? "text-primary drop-shadow-[0_0_8px_oklch(from_var(--primary)_l_c_h_/_0.8)]" : "text-muted-foreground/70")}>
                                    <Icon className="h-6 w-6" />
                                </span>

                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Desktop Sidebar Navigation */}
            <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 p-6 z-50">
                <div className="glass-panel w-full h-full rounded-3xl flex flex-col p-4 bg-black/40">
                    <div className="mb-8 px-4 py-2">
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">Liframes</h1>
                    </div>

                    <div className="flex-1 flex flex-col gap-2 overflow-y-auto no-scrollbar">
                        {allItems.map((item) => {
                            const Icon = item.icon;
                            const isActive =
                                pathname === item.href ||
                                (item.href !== "/" && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="relative group px-4 py-3 rounded-xl overflow-hidden"
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="desktop-nav-pill"
                                            className="absolute inset-0 bg-primary/10 border-l-2 border-primary"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ duration: 0.3 }}
                                        />
                                    )}
                                    <div className="relative z-10 flex items-center gap-3">
                                        <Icon className={cn("h-5 w-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                                        <span className={cn("font-medium transition-colors", isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                                            {item.label}
                                        </span>
                                    </div>

                                    {/* Hover Glow */}
                                    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </Link>
                            )
                        })}
                    </div>

                    <div className="mt-auto px-4 py-4 border-t border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-purple-500" />
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">User</span>
                                <span className="text-xs text-muted-foreground">Pro Member</span>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}
