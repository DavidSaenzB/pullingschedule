'use server'

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const secretKey = process.env.JWT_SECRET || 'super-secret-key-for-dev'
const key = new TextEncoder().encode(secretKey)

export async function login(pin: string) {
  if (pin === process.env.MASTER_PIN) {
    const expires = new Date(Date.now() + 60 * 60 * 1000)
    const session = await new SignJWT({ user: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(key)
      
    const cookieStore = await cookies();
    cookieStore.set('session', session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
    return { success: true }
  }
  return { success: false, error: 'Invalid PIN' }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.set('session', '', { expires: new Date(0) })
}

export async function getSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value
  if (!session) return null
  try {
    const { payload } = await jwtVerify(session, key, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (err) {
    return null
  }
}
