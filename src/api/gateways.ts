const endpoint = '/gateway/api/v1/gateways'

export type Gateway = {
  id: string
  name: string
  description: string
  basePath: string
  enabled: boolean
  favorite: boolean
  authenticationId: string | null
  createdAt: string
  updatedAt: string
}

export async function fetchGateways(token: string): Promise<Gateway[]> {
  const res = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
  return res.json()
}

export type CreateGatewayInput = {
  name: string
  description: string
  basePath: string
  authentication?: { id: string }
}

export async function createGateway(token: string, input: CreateGatewayInput): Promise<Gateway> {
  const res = await fetch(endpoint, {
    method: 'POST',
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
  return data as Gateway
}

export async function patchGatewayEnabled(token: string, id: string, enabled: boolean): Promise<Gateway> {
  const res = await fetch(`${endpoint}/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ enabled })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof data === 'string' ? data : data?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return data as Gateway
}

export async function patchGatewayFavorite(token: string, id: string, favorite: boolean): Promise<Gateway> {
  const res = await fetch(`${endpoint}/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ favorite })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof data === 'string' ? data : data?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return data as Gateway
}

export type UpdateGatewayInput = {
  name: string
  description: string
  basePath: string
  authentication?: { id: string }
}

export async function updateGateway(token: string, id: string, input: UpdateGatewayInput): Promise<Gateway> {
  const res = await fetch(`${endpoint}/${id}`, {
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
  return data as Gateway
}

export async function fetchGatewayById(token: string, id: string): Promise<Gateway> {
  const res = await fetch(`${endpoint}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
  return res.json()
}
