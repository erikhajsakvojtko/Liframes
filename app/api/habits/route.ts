import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const date = searchParams.get("date") // If provided, fetch logs for this date

        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Fetch user's habits
        let query = supabase
            .from("habits")
            .select(`
                *,
                habit_logs(date, count, completed)
            `)
            .eq("user_id", user.id)
            .eq("archived", false)
            .order("created_at", { ascending: true })

        if (date) {
            // Filter logs in memory or try to make the join filtered? 
            // Supabase join filtering is tricky. 
            // Better to fetch habits and then logs for the range, OR
            // fetch habits and filter logs in application code if we want *specific* date attached.
            // BUT: If a log doesn't exist for today, we want the habit anyway.

            // The above select returns ALL logs for the habit. That's heavy if used long term.
            // Optimized approach for daily view:
            // 1. Fetch active habits.
            // 2. Fetch logs for these habits on {date}.

            // Let's do simple separate queries for now for cleaner logic.
        }

        const { data: habits, error } = await supabase
            .from("habits")
            .select("*")
            .eq("user_id", user.id)
            .eq("archived", false)
            .order("created_at", { ascending: true })

        if (error) throw error

        if (date) {
            const { data: logs, error: logsError } = await supabase
                .from("habit_logs")
                .select("*")
                .eq("user_id", user.id)
                .eq("date", date)

            if (logsError) throw logsError

            // Map logs to habits
            const habitsWithLogs = habits.map(habit => {
                const log = logs.find(l => l.habit_id === habit.id)
                return {
                    ...habit,
                    today_log: log || null
                }
            })
            return NextResponse.json(habitsWithLogs)
        }

        return NextResponse.json(habits)

    } catch (err: any) {
        console.error("Habits API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const json = await request.json()
        const { name, description, frequency, target, color } = json

        const { data, error } = await supabase
            .from("habits")
            .insert({
                user_id: user.id,
                name,
                description,
                frequency: frequency || 'daily',
                target: target || 1,
                color: color || 'emerald'
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Habits API POST Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
