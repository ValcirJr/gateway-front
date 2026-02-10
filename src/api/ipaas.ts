const base = '/gateway/api/v1/resources'

async function req(path: string, token: string) {
  const res = await fetch(path, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const text = typeof json === 'string' ? json : json?.message
    throw new Error(text || `HTTP ${res.status}`)
  }
  return json
}

export async function fetchApplications(token: string): Promise<any[]> {
  return req(`${base}/applications`, token)
}

export async function fetchServices(token: string, applicationId: string): Promise<any[]> {
  return req(`${base}/applications/${applicationId}/services`, token)
}

export async function fetchResources(token: string, applicationId: string, serviceId: string): Promise<any[]> {
  return req(`${base}/applications/${applicationId}/services/${serviceId}/resources`, token)
}

export async function fetchEnvironments(token: string, applicationId: string, serviceId: string): Promise<any[]> {
  return req(`${base}/applications/${applicationId}/services/${serviceId}/environments`, token)
}

export async function fetchAccounts(token: string, applicationId: string, serviceId: string, environmentId: string): Promise<any[]> {
  return req(`${base}/applications/${applicationId}/services/${serviceId}/environments/${environmentId}/accounts`, token)
}
