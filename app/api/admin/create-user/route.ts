import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { first_name, last_name, email, calling_user_id } = body

    // Verify the calling user is a main_admin
    const { data: callingUser } = await supabaseAdmin
      .from('admin_users')
      .select('role')
      .eq('id', calling_user_id)
      .single()

    if (!callingUser || callingUser.role !== 'main_admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Generate username from first and last name
    const username = (first_name.toLowerCase() + '.' + last_name.toLowerCase()).replace(/\s+/g, '')

    // Generate temporary password
    const tempPassword = 'Temp' + Math.random().toString(36).slice(-6) + '!' + Math.floor(Math.random() * 90 + 10)

    // Create auth user
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    // Create admin_users record
    const { error: dbError } = await supabaseAdmin
      .from('admin_users')
      .insert({
        id: authUser.user.id,
        email,
        username,
        first_name,
        last_name,
        role: 'regular_admin',
        must_change_password: true,
        password_reset_required: false,
        is_active: true
      })

    if (dbError) {
      // Clean up auth user if db insert fails
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id)
      return NextResponse.json({ error: dbError.message }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      username,
      tempPassword,
      email
    })

  } catch (error) {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}