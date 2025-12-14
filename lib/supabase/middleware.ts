import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    try {
        let supabaseResponse = NextResponse.next({
            request,
        })

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!supabaseUrl || !supabaseKey) {
            console.error('Middleware: Missing Supabase environment variables')
            return supabaseResponse // Proceed without checking auth if env vars are missing to avoid crash
        }

        const supabase = createServerClient(
            supabaseUrl,
            supabaseKey,
            {
                cookies: {
                    getAll() {
                        return request.cookies.getAll()
                    },
                    setAll(cookiesToSet) {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            request.cookies.set(name, value)
                        )
                        supabaseResponse = NextResponse.next({
                            request,
                        })
                        cookiesToSet.forEach(({ name, value, options }) =>
                            supabaseResponse.cookies.set(name, value, options)
                        )
                    },
                },
            }
        )

        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (
            !user &&
            !request.nextUrl.pathname.startsWith('/login') &&
            !request.nextUrl.pathname.startsWith('/auth')
        ) {
            const url = request.nextUrl.clone()
            url.pathname = '/login'
            return NextResponse.redirect(url)
        }

        if (user) {
            // Create a try-catch for the profile fetch specifically, to handle RLS or missing table errors gracefully
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('verification_status')
                    .eq('id', user.id)
                    .single()

                if (
                    profile?.verification_status === 'pending' &&
                    !request.nextUrl.pathname.startsWith('/onboarding')
                ) {
                    const url = request.nextUrl.clone()
                    url.pathname = '/onboarding/verify'
                    return NextResponse.redirect(url)
                }
            } catch (profileError) {
                console.error('Middleware: Error fetching profile', profileError)
            }
        }

        return supabaseResponse
    } catch (e) {
        // If you haven't yet verified environment variables, 
        // NEXT_PUBLIC_SUPABASE_URL might be missing.
        console.error('Middleware Error:', e)
        return NextResponse.next({
            request: {
                headers: request.headers,
            },
        })
    }
}
