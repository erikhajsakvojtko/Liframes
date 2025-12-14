import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let query = supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })

    if (date) {
        query = query.eq("date", date)
    } else {
        query = query.limit(50) // Fallback
    }

    const { data, error } = await query

    if (error) {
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
        const { date, meal_type, food_name, calories, protein_g, carbs_g, fat_g } = json

        const { data, error } = await supabase
            .from("food_logs")
            .insert({
                user_id: user.id,
                date,
                meal_type,
                food_name,
                calories: Number(calories),
                protein_g: Number(protein_g),
                carbs_g: Number(carbs_g),
                fat_g: Number(fat_g)
            })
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

export async function DELETE(request: Request) {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!id) {
        return NextResponse.json({ error: "Missing ID" }, { status: 400 })
    }

    const { error } = await supabase
        .from("food_logs")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
