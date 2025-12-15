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
            .from("vehicles")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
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
        const { name, make, model, year, license_plate, vin, current_mileage, mileage_unit, image_url, notes } = json

        // Generate slug
        const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'vehicle'
        let slug = baseSlug

        // Simple distinctness check - append random string if needed or just try insert
        // For better UX, we could query for existence, but for now let's just append a short random hash to ensure uniqueness easily
        // Or actually, let's try to make it clean first.

        // Check if slug exists for user
        const { data: existing } = await supabase
            .from("vehicles")
            .select("slug")
            .eq("user_id", user.id)
            .eq("slug", slug)
            .single()

        if (existing) {
            slug = `${slug}-${Math.floor(Math.random() * 1000)}`
        }

        const { data, error } = await supabase
            .from("vehicles")
            .insert({
                user_id: user.id,
                name,
                slug,
                make,
                model,
                year: year ? parseInt(year) : null,
                license_plate,
                vin,
                current_mileage: current_mileage ? parseInt(current_mileage) : 0,
                mileage_unit: mileage_unit || 'km',
                image_url,
                notes
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
