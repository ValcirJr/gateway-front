const endpoint = 'https://api-newconnector.dev.totvs.app/connector/api/v1/tokens'

export type TokenResponse = {
  accessToken: string
  refreshToken?: string
}

export type ErrorResponse = {
  code?: string
  message?: string
  detailedMessage?: string
}

export async function loginRequest(login: string, password: string): Promise<TokenResponse> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: login, password })
  })
  const data = await res.json().catch(() => ({}))
  if (res.ok && (data as TokenResponse).accessToken) {
    return data as TokenResponse
  }
  const err = data as ErrorResponse
  const code = err.code || err.message
  const msg = code === 'FLUIG_CONNECTOR_401'
    ? 'Invalid credentials'
    : err.detailedMessage || err.message || `Error ${res.status}`
  throw new Error(msg)
}
