const base = '/gateway/api/v1/authorizations'

export type AuthorizationItem = {
  id: string
  type: string
  name: string
  usedBy: number
  createdAt: string
}

export type AuthorizationsResponse = {
  items: AuthorizationItem[]
  total: number
  page: number
  pageSize: number
  hasNext: boolean
  hasPrevious: boolean
}

export async function fetchAuthorizations(token: string): Promise<AuthorizationsResponse> {
  const res = await fetch(base, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
  return res.json()
}

export type CreateAuthorizationInput = {
  name: string
  type: 'BASIC' | 'API_KEY'
  userName?: string
  password?: string
}

export async function createAuthorization(token: string, tenantId: string, input: CreateAuthorizationInput): Promise<any> {
  const res = await fetch(base, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-tenant-id': tenantId
    },
    body: JSON.stringify(input)
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof data === 'string' ? data : data?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return data
}

export type UpdateAuthorizationInput = {
  name?: string
  userName?: string
  password?: string
}

export async function updateAuthorization(token: string, authId: string, input: UpdateAuthorizationInput): Promise<any> {
  const res = await fetch(`${base}/${authId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(input)
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof data === 'string' ? data : data?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return data
}

export async function deleteAuthorization(token: string, authId: string, tenantId?: string): Promise<void> {
  try {
    const res = await fetch(`${base}/${authId}`, {
      method: 'DELETE',
      keepalive: true,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(tenantId ? { 'x-tenant-id': tenantId } : {})
      }
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(text || `HTTP ${res.status}`)
    }
  } catch (e: any) {
    const msg = String(e?.message || '')
    const name = String(e?.name || '')
    if (name.includes('Abort') || msg.includes('Abort') || msg.includes('ERR_ABORTED')) {
      return
    }
    throw e
  }
}
