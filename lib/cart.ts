import { cookies } from "next/headers"
import { v4 as uuidv4 } from "uuid"

const CART_SESSION_COOKIE = "cart_session_id"
const CART_SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export async function getCartSessionId(): Promise<string> {
  const cookieStore = await cookies()
  let sessionId = cookieStore.get(CART_SESSION_COOKIE)?.value

  if (!sessionId) {
    sessionId = uuidv4()
    cookieStore.set(CART_SESSION_COOKIE, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: CART_SESSION_MAX_AGE,
      path: "/",
    })
  }

  return sessionId
}

export async function clearCartSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(CART_SESSION_COOKIE)
}
