import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabase
        .from("profiles")
        .select("goal_calories, goal_protein, goal_carbs, goal_fat")
        .eq("id", user.id)
        .single()

    if (error) {
        // If profile doesn't exist for some reason, return defaults or 404
        // But trigger should handle it. 
        if (error.code === 'PGRST116') { // Not found
            // Maybe just return defaults if profile missing? Or error?
            // Let's return defaults mock
            return NextResponse.json({
                goal_calories: 2500,
                goal_protein: 180,
                goal_carbs: 250,
                goal_fat: 80
            })
        }
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const json = await request.json()
        const { goal_calories, goal_protein, goal_carbs, goal_fat } = json

        const { data, error } = await supabase
            .from("profiles")
            .update({
                goal_calories,
                goal_protein,
                goal_carbs,
                goal_fat
            })
            .eq("id", user.id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (e) {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
    }
}
