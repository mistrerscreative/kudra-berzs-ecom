import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

// Admin-only Supabase client (bypasses RLS)
const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

interface RequestBody {
  action: 'create_user' | 'delete_user' | 'update_role' | 'set_password'
  email?: string
  password?: string
  name?: string
  role?: string
  user_id?: string
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Verify the caller is an authenticated admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return jsonError('Missing Authorization header', 401)
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user: caller }, error: authError } = await adminClient.auth.getUser(token)
    if (authError || !caller) {
      return jsonError('Invalid token', 401)
    }

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', caller.id)
      .single()

    if (!callerProfile || callerProfile.role !== 'admin') {
      return jsonError('Admin access required', 403)
    }

    // 2. Parse request body
    const body: RequestBody = await req.json()

    // 3. Handle actions
    switch (body.action) {
      case 'create_user': {
        if (!body.email || !body.password || !body.name || !body.role) {
          return jsonError('Missing fields: email, password, name, role', 400)
        }

        // Use admin API — does NOT create a session (avoids session hijack)
        const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
          email: body.email,
          password: body.password,
          email_confirm: true, // auto-confirm so they can log in immediately
          user_metadata: { name: body.name },
        })
        if (createErr) {
          return jsonError(createErr.message, 400)
        }

        // Update profile with name, surname, and role
        const [firstName, ...rest] = body.name.trim().split(' ')
        const surname = rest.join(' ')
        const { error: profileErr } = await adminClient
          .from('profiles')
          .update({ name: firstName, surname, role: body.role })
          .eq('id', newUser.user.id)

        if (profileErr) {
          return jsonError(profileErr.message, 500)
        }

        return jsonOk({ user_id: newUser.user.id, email: body.email })
      }

      case 'delete_user': {
        if (!body.user_id) {
          return jsonError('Missing field: user_id', 400)
        }

        // Prevent self-deletion
        if (body.user_id === caller.id) {
          return jsonError('Cannot delete yourself', 400)
        }

        // Delete from auth.users — cascades to profiles via FK
        const { error: deleteErr } = await adminClient.auth.admin.deleteUser(body.user_id)
        if (deleteErr) {
          return jsonError(deleteErr.message, 400)
        }

        return jsonOk({ deleted: body.user_id })
      }

      case 'set_password': {
        if (!body.user_id || !body.password) {
          return jsonError('Missing fields: user_id, password', 400)
        }
        if (body.password.length < 6) {
          return jsonError('Password must be at least 6 characters', 400)
        }

        const { error: pwErr } = await adminClient.auth.admin.updateUserById(body.user_id, {
          password: body.password,
        })
        if (pwErr) {
          return jsonError(pwErr.message, 400)
        }

        return jsonOk({ updated: body.user_id })
      }

      case 'update_role': {
        if (!body.user_id || !body.role) {
          return jsonError('Missing fields: user_id, role', 400)
        }

        const { data: updated, error: updateErr } = await adminClient
          .from('profiles')
          .update({ role: body.role })
          .eq('id', body.user_id)
          .select()
          .single()

        if (updateErr) {
          return jsonError(updateErr.message, 400)
        }

        return jsonOk({ profile: updated })
      }

      default:
        return jsonError(`Unknown action: ${body.action}`, 400)
    }
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Internal server error', 500)
  }
})

function jsonOk(data: Record<string, unknown>) {
  return new Response(JSON.stringify({ success: true, data }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 200,
  })
}

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status,
  })
}
