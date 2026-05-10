import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const secretKey = process.env.JWT_SECRET || 'super-secret-key-for-dev'
const key = new TextEncoder().encode(secretKey)

export async function middleware(request: NextRequest) {
  const isLoginPage = request.nextUrl.pathname === '/login'
  const session = request.cookies.get('session')?.value

  let isAuthenticated = false
  if (session) {
    try {
      await jwtVerify(session, key, { algorithms: ['HS256'] })
      isAuthenticated = true
    } catch (err) {
      // invalid session
    }
  }

  // If user is trying to access protected route without session
  if (!isAuthenticated && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If user is authenticated and trying to access login page
  if (isAuthenticated && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
