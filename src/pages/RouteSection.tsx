import { useEffect, useState } from 'react'
import { Card, Typography, Alert, Space, Button, message } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRouteDetails } from '../api/routes'

export default function RouteSection() {
  const { gatewayId, routeId, section } = useParams()
  const navigate = useNavigate()
  const [, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState<any | null>(null)

  const load = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    if (!gatewayId || !routeId || !section) {
      navigate('/gateways', { replace: true })
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetchRouteDetails(token, gatewayId, routeId)
      setRoute(res)
    } catch (e: any) {
      setError(e?.message || 'Failed to load route')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [gatewayId, routeId, section])

  const title = (section || '').toUpperCase()
  const data = section && route ? route[section] : null

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }} loading={loading}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>{title} Configuration</Typography.Title>
          <Space>
            <Button onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        {data ? (
          <pre style={{ background: '#0b1220', color: '#e5e7eb', padding: 12, borderRadius: 8, overflowX: 'auto' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        ) : (
          <Alert type="info" message="No data for this section" />
        )}
      </Card>
    </div>
  )
}
