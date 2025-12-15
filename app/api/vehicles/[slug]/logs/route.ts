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
            .select("id, current_mileage")
            .eq("user_id", user.id)
            .eq("slug", params.slug)
            .single()

        if (vehicleError || !vehicle) {
            return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
        }

        const json = await request.json()
        const { date, type, title, mileage, cost, notes, location } = json

        // Create log
        const { data, error } = await supabase
            .from("vehicle_logs")
            .insert({
                user_id: user.id,
                vehicle_id: vehicle.id,
                date: date || new Date().toISOString(),
                type,
                title,
                mileage: mileage ? parseInt(mileage) : null,
                cost: cost ? parseFloat(cost) : null,
                notes,
                location
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // If mileage is provided and greater than current vehicle mileage, update vehicle
        if (mileage && mileage > (vehicle.current_mileage || 0)) {
            await supabase
                .from("vehicles")
                .update({ current_mileage: mileage })
                .eq("id", vehicle.id)
        }

        return NextResponse.json(data)
    } catch (err: any) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
