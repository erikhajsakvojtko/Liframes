import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { subDays, format } from "date-fns"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const today = new Date()
        const startDate = subDays(today, 6) // Last 7 days including today
        const startDateStr = format(startDate, "yyyy-MM-dd")

        // Parallel fetch
        const [sleepRes, foodRes, workoutRes] = await Promise.all([
            supabase
                .from("sleep_logs")
                .select("date, duration_minutes")
                .eq("user_id", user.id)
                .gte("date", startDateStr)
                .order("date"),
            supabase
                .from("food_logs")
                .select("date, calories")
                .eq("user_id", user.id)
                .gte("date", startDateStr),
            supabase
                .from("workouts")
                .select("date")
                .eq("user_id", user.id)
                .gte("date", startDateStr)
        ])

        if (sleepRes.error) return NextResponse.json({ error: sleepRes.error.message }, { status: 500 })
        if (foodRes.error) return NextResponse.json({ error: foodRes.error.message }, { status: 500 })
        if (workoutRes.error) return NextResponse.json({ error: workoutRes.error.message }, { status: 500 })

        // Aggregate
        // Create map of last 7 dates
        const data = []
        for (let i = 0; i < 7; i++) {
            const d = subDays(today, 6 - i)
            const dateStr = format(d, "yyyy-MM-dd")

            const sleepLog = sleepRes.data.find(l => l.date === dateStr)
            const dailyCalories = foodRes.data
                .filter(l => l.date === dateStr)
                .reduce((sum, l) => sum + (l.calories || 0), 0)
            const dailyWorkouts = workoutRes.data.filter(l => l.date === dateStr).length

            data.push({
                date: format(d, "MMM dd"), // For display
                rawDate: dateStr,
                sleep: sleepLog ? (sleepLog.duration_minutes || 0) / 60 : 0, // hours
                calories: dailyCalories,
                workouts: dailyWorkouts
            })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Analytics API GET Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}
