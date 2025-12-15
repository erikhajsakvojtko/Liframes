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

        // Get Property ID
        const { data: property } = await supabase
            .from("properties")
            .select("id")
            .eq("user_id", user.id)
            .eq("slug", params.slug)
            .single()

        if (!property) return NextResponse.json({ error: "Property not found" }, { status: 404 })

        const json = await request.json()
        const { type, provider, account_number, cost, billing_cycle, start_date, end_date, interest_rate, notes } = json

        const { data, error } = await supabase
            .from("property_details")
            .insert({
                property_id: property.id,
                type,
                provider,
                account_number,
                cost: cost ? parseFloat(cost) : null,
                billing_cycle,
                start_date,
                end_date,
                interest_rate: interest_rate ? parseFloat(interest_rate) : null,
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
