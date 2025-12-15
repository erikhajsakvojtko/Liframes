import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { data, error } = await supabase
            .from("profiles")
            .select("goal_calories, goal_protein, goal_carbs, goal_fat, enabled_features")
            .eq("id", user.id)
            .single()

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json({
                    goal_calories: 2500,
                    goal_protein: 180,
                    goal_carbs: 250,
                    goal_fat: 80,
                    enabled_features: ["analytics", "finance", "people", "vault", "habits", "nutrition", "workout", "sleep", "vehicles", "properties"]
                })
            }
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        console.error("API Error:", err)
        return NextResponse.json({ error: "Internal Server Error", details: err.message }, { status: 500 })
    }
}

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const json = await request.json()
        const { goal_calories, goal_protein, goal_carbs, goal_fat, enabled_features } = json

        const updateData: any = {
            goal_calories, goal_protein, goal_carbs, goal_fat
        }
        if (enabled_features) updateData.enabled_features = enabled_features

        const { data, error } = await supabase
            .from("profiles")
            .update(updateData)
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
