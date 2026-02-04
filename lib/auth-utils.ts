import { jwtVerify, SignJWT } from "jose"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function getJwtSecretKey() {
  const secret = new TextEncoder().encode(JWT_SECRET);
  return secret;
}

export async function verifyAuth(token: string) {
  try {
    const { payload } = await jwtVerify(token, await getJwtSecretKey())
    return payload
  } catch (error) {
    return null
  }
}
