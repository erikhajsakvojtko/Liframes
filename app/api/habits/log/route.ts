import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const json = await request.json()
        const { habit_id, date, count, completed } = json

        if (!habit_id || !date) {
            return NextResponse.json({ error: "Missing habit_id or date" }, { status: 400 })
        }

        // Upsert log
        const { data, error } = await supabase
            .from("habit_logs")
            .upsert({
                user_id: user.id,
                habit_id,
                date,
                count,
                completed
            }, {
                onConflict: 'habit_id, date'
            })
            .select()
            .single()

        if (error) throw error

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("Habit Log API Error:", err)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
