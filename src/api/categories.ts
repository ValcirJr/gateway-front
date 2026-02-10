const base = '/gateway/api/v1/gateways'

export type RouteItem = {
  id: string
  name: string
  description: string
  method: string
  path: string
  enabled: boolean
  revisionId: string
  categoryId: string
  createdAt: string
  updatedAt: string
}

export type CategoryItem = {
  id: string
  gatewayId: string
  name: string
  routes: RouteItem[]
  createdAt: string
  updatedAt: string
}

export type CategoriesResponse = {
  items: CategoryItem[]
  total: number
}

export async function fetchGatewayCategories(token: string, gatewayId: string): Promise<CategoriesResponse> {
  const res = await fetch(`${base}/${gatewayId}/categories?expand=route`, {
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

export async function createGatewayCategory(token: string, gatewayId: string, name: string): Promise<void> {
  const res = await fetch(`${base}/${gatewayId}/categories`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name })
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `HTTP ${res.status}`)
  }
}
