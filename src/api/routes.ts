const base = '/gateway/api/v1/gateways'

export async function patchRouteEnabled(token: string, gatewayId: string, routeId: string, enabled: boolean): Promise<void> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ enabled })
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export async function createRoute(token: string, gatewayId: string, name: string, categoryId: string): Promise<void> {
  const res = await fetch(`${base}/${gatewayId}/routes`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, categoryId })
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export async function fetchRouteDetails(token: string, gatewayId: string, routeId: string): Promise<any> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}`, {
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

export async function updateRoute(token: string, gatewayId: string, routeId: string, data: any): Promise<any> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof json === 'string' ? json : json?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return json
}

export async function promoteRouteRevision(token: string, gatewayId: string, routeId: string, revisionId: string): Promise<void> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}/revisions/${revisionId}/promote`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export async function fetchRouteRevisions(token: string, gatewayId: string, routeId: string): Promise<any> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}/revisions`, {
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

export async function fetchRouteRevisionDetails(token: string, gatewayId: string, routeId: string, revisionId: string): Promise<any> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}/revisions/${revisionId}`, {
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

export async function rollbackRouteRevision(token: string, gatewayId: string, routeId: string, revisionId: string): Promise<void> {
  const res = await fetch(`${base}/${gatewayId}/routes/${routeId}/revisions/${revisionId}/rollback`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
}
