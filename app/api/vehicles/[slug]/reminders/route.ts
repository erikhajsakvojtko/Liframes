import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(
    request: Request,
    props: { params: Promise<{ slug: string }> }
) {
    const params = await props.params;
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Get Vehicle ID from slug
        const { data: vehicle, error: vehicleError } = await supabase
            .from("vehicles")
            .select("id")
            .eq("user_id", user.id)
            .eq("slug", params.slug)
            .single()

        if (vehicleError || !vehicle) {
            return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
        }

        const json = await request.json()
        const { title, due_date, due_mileage, is_recurring, recurrence_type, recurrence_interval_days, recurrence_interval_mileage } = json

        const { data, error } = await supabase
            .from("vehicle_reminders")
            .insert({
                user_id: user.id,
                vehicle_id: vehicle.id,
                title,
                due_date,
                due_mileage: due_mileage ? parseInt(due_mileage) : null,
                is_recurring,
                recurrence_type,
                recurrence_interval_days: recurrence_interval_days ? parseInt(recurrence_interval_days) : null,
                recurrence_interval_mileage: recurrence_interval_mileage ? parseInt(recurrence_interval_mileage) : null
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
