import { useEffect, useState } from 'react'
import { Card, Typography, Alert, Space, Button, message, Select } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRouteDetails, promoteRouteRevision, fetchRouteRevisions, fetchRouteRevisionDetails, rollbackRouteRevision } from '../api/routes'

export default function RouteConfig() {
  const { gatewayId, routeId } = useParams()
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState<any | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [revisions, setRevisions] = useState<any[]>([])
  const [selectedRevisionId, setSelectedRevisionId] = useState<string | null>(null)
  const [selectedRevision, setSelectedRevision] = useState<any | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const load = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    if (!gatewayId || !routeId) {
      navigate('/gateways', { replace: true })
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetchRouteDetails(token, gatewayId, routeId)
      setRoute(res)
      try {
        const revs = await fetchRouteRevisions(token, gatewayId, routeId)
        const items = Array.isArray(revs) ? revs : (revs?.items || [])
        setRevisions(items)
        setSelectedRevisionId(null)
        setSelectedRevision(null)
      } catch {}
    } catch (e: any) {
      setError(e?.message || 'Failed to load route')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [gatewayId, routeId])
  useEffect(() => {
    if (notice) {
      if (notice.type === 'success') messageApi.success(notice.text)
      else messageApi.error(notice.text)
      setNotice(null)
    }
  }, [notice])

  const statusColor = (s: string) => {
    const k = (s || '').toUpperCase()
    if (k === 'DRAFT') return '#64748b'
    if (k === 'DEPRECATED') return '#f59e0b'
    if (k === 'PUBLISHABLE') return '#3b82f6'
    if (k === 'ACTIVE') return '#10b981'
    return '#64748b'
  }

  const onPublish = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId || !route?.revisionId) {
      navigate('/login', { replace: true })
      return
    }
    setPublishing(true)
    try {
      await promoteRouteRevision(token, gatewayId, routeId, route.revisionId)
      await load()
      setNotice({ type: 'success', text: 'Rota publicada' })
    } catch (e: any) {
      setNotice({ type: 'error', text: e?.message || 'Falha ao publicar rota' })
    } finally {
      setPublishing(false)
    }
  }

  const onChangeRevision = async (value: string | null) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSelectedRevisionId(value)
    setSelectedRevision(null)
    if (value) {
      try {
        const rev = await fetchRouteRevisionDetails(token, gatewayId, routeId, value)
        setSelectedRevision(rev)
      } catch (e: any) {
        setNotice({ type: 'error', text: e?.message || 'Falha ao carregar versão' })
      }
    }
  }

  const onRollback = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId || !selectedRevisionId) {
      navigate('/login', { replace: true })
      return
    }
    try {
      await rollbackRouteRevision(token, gatewayId, routeId, selectedRevisionId)
      await load()
      setSelectedRevisionId(null)
      setSelectedRevision(null)
      setNotice({ type: 'success', text: 'Versão restaurada' })
    } catch (e: any) {
      setNotice({ type: 'error', text: e?.message || 'Falha ao restaurar versão' })
    }
  }

  const SectionCard = ({ title, section }: { title: string, section: string }) => (
    <Card
      hoverable
      onClick={() => navigate(`/gateways/${gatewayId}/routes/${routeId}/${section}`)}
      style={{ flex: 1 }}
    >
      <Typography.Text strong>{title}</Typography.Text>
      <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
        Click to configure
      </Typography.Paragraph>
    </Card>
  )

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }} loading={loading}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Route Configuration</Typography.Title>
          <Space>
            <Button onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        {route && (
          <>
            <Card type="inner" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <Typography.Title level={4} style={{ margin: 0 }}>{route.name}</Typography.Title>
                <Select
                  style={{ minWidth: 220 }}
                  value={selectedRevisionId ?? route.revisionId}
                  onChange={(v) => onChangeRevision(v)}
                  options={(revisions || []).map((r: any) => ({
                    label: `v${r.versionNumber} — ${r.status}`,
                    value: r.id
                  }))}
                />
              </div>
              <Space>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0 12px',
                    height: 24,
                    lineHeight: '24px',
                    borderRadius: 9999,
                    background: statusColor(selectedRevision?.status ?? route.status),
                    color: '#fff',
                    fontWeight: 600
                  }}
                >
                  {(selectedRevision?.status ?? route.status) || 'DRAFT'}
                </span>
                {String(selectedRevision?.status ?? route.status).toUpperCase() === 'DRAFT' && (
                  <Button type="primary" onClick={onPublish} loading={publishing}>Publicar</Button>
                )}
                {String(selectedRevision?.status).toUpperCase() === 'DEPRECATED' && (
                  <Button onClick={onRollback}>Restaurar</Button>
                )}
              </Space>
              </div>
              {route.description && (
                <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
                  {route.description}
                </Typography.Paragraph>
              )}
            </Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space style={{ width: '100%' }}>
                <Card
                  hoverable={String(selectedRevision?.status ?? route.status).toUpperCase() !== 'DEPRECATED'}
                  onClick={() => {
                    if (String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED') return
                    navigate(`/gateways/${gatewayId}/routes/${routeId}/client`)
                  }}
                  style={{ flex: 1, opacity: String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 0.6 : 1 }}
                >
                  <Typography.Text strong>Client</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                    {String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 'Consulta' : 'Click to configure'}
                  </Typography.Paragraph>
                </Card>
                <Card
                  hoverable={String(selectedRevision?.status ?? route.status).toUpperCase() !== 'DEPRECATED'}
                  onClick={() => {
                    if (String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED') return
                    navigate(`/gateways/${gatewayId}/routes/${routeId}/resource`)
                  }}
                  style={{ flex: 1, opacity: String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 0.6 : 1 }}
                >
                  <Typography.Text strong>Resource</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                    {String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 'Consulta' : 'Click to configure'}
                  </Typography.Paragraph>
                </Card>
              </Space>
              <Space style={{ width: '100%' }}>
                <Card
                  hoverable={String(selectedRevision?.status ?? route.status).toUpperCase() !== 'DEPRECATED'}
                  onClick={() => {
                    if (String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED') return
                    navigate(`/gateways/${gatewayId}/routes/${routeId}/response`)
                  }}
                  style={{ flex: 1, opacity: String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 0.6 : 1 }}
                >
                  <Typography.Text strong>Response</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                    {String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 'Consulta' : 'Click to configure'}
                  </Typography.Paragraph>
                </Card>
                <Card
                  hoverable={String(selectedRevision?.status ?? route.status).toUpperCase() !== 'DEPRECATED'}
                  onClick={() => {
                    if (String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED') return
                    navigate(`/gateways/${gatewayId}/routes/${routeId}/ipaasResource`)
                  }}
                  style={{ flex: 1, opacity: String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 0.6 : 1 }}
                >
                  <Typography.Text strong>iPaaS Resource</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                    {String(selectedRevision?.status ?? route.status).toUpperCase() === 'DEPRECATED' ? 'Consulta' : 'Click to configure'}
                  </Typography.Paragraph>
                </Card>
              </Space>
            </Space>
          </>
        )}
      </Card>
    </div>
  )
}
