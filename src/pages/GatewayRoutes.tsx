import { useEffect, useState } from 'react'
import { Card, Typography, Alert, Button, Space, Switch, message, Modal, Form, Input } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchGatewayCategories } from '../api/categories'
import { fetchGatewayById } from '../api/gateways'
import type { CategoryItem } from '../api/categories'

export default function GatewayRoutes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [updating, setUpdating] = useState<Record<string, boolean>>({})
  const [newOpen, setNewOpen] = useState(false)
  const [newLoading, setNewLoading] = useState(false)
  const [routeOpen, setRouteOpen] = useState<string | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [basePath, setBasePath] = useState<string>('')
  const onToggleRouteEnabled = async (routeId: string, checked: boolean) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    setUpdating((u) => ({ ...u, [routeId]: true }))
    let prev: boolean | undefined
    setCategories((cats) =>
      cats.map((c) => ({
        ...c,
        routes: c.routes.map((r) => {
          if (r.id === routeId) {
            prev = r.enabled
            return { ...r, enabled: checked }
          }
          return r
        })
      }))
    )
    try {
      const { patchRouteEnabled } = await import('../api/routes')
      await patchRouteEnabled(token, id as string, routeId, checked)
    } catch (e: any) {
      setCategories((cats) =>
        cats.map((c) => ({
          ...c,
          routes: c.routes.map((r) => (r.id === routeId ? { ...r, enabled: prev ?? r.enabled } : r))
        }))
      )
      messageApi.error(e?.message || 'Failed to update route')
    } finally {
      setUpdating((u) => ({ ...u, [routeId]: false }))
    }
  }

  const load = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    if (!id) {
      navigate('/gateways', { replace: true })
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetchGatewayCategories(token, id)
      setCategories(res.items)
      try {
        const g = await fetchGatewayById(token, id)
        setBasePath(g.basePath || '')
      } catch {}
      try {
        const parts = token.split('.')
        if (parts.length >= 2) {
          const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
          const json = JSON.parse(atob(b64))
          setCompanyId(json?.companyId || null)
        }
      } catch {}
    } catch (e: any) {
      setError(e?.message || 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const methodColor = (m: string) => {
    const k = (m || '').toUpperCase()
    if (k === 'GET') return '#10b981'
    if (k === 'POST') return '#3b82f6'
    if (k === 'PATCH') return '#a855f7'
    if (k === 'PUT') return '#06b6d4'
    if (k === 'DELETE') return '#ef4444'
    return '#64748b'
  }
  const buildFullPath = (p: string) => {
    const bp = (basePath || '').replace(/^\/+/, '')
    const rp = (p || '').replace(/^\/+/, '')
    const sub = companyId ? `${companyId}.` : ''
    return `${sub}gateway.local.test/${bp}/${rp}`
  }

  const renderRouteCard = (record: any) => (
    <Card key={record.id} type="inner" style={{ marginBottom: 8 }} hoverable onClick={(e) => {
      const t = e.target as HTMLElement
      if (t.closest('.ant-switch')) return
      if (t.closest('[data-copy-url="true"]')) return
      navigate(`/gateways/${id}/routes/${record.id}`)
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '0 12px',
              height: 24,
              lineHeight: '24px',
              borderRadius: 9999,
              background: methodColor(record.method),
              color: '#fff',
              fontWeight: 600
            }}
          >
            {record.method ? record.method : 'UNDEFINED'}
          </span>
          <Typography.Text strong>{record.name}</Typography.Text>
          <Typography.Text
            type="secondary"
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: 12,
              cursor: 'pointer'
            }}
            data-copy-url="true"
            onClick={(ev) => {
              ev.stopPropagation()
              const url = buildFullPath(record.path)
              navigator.clipboard.writeText(url).then(
                () => messageApi.success('URL copiada'),
                () => messageApi.error('Falha ao copiar URL')
              )
            }}
          >
            {buildFullPath(record.path)}
          </Typography.Text>
        </div>
        <Switch
          checked={record.enabled}
          disabled={!!updating[record.id]}
          onChange={(checked) => onToggleRouteEnabled(record.id, checked)}
        />
      </div>
      {record.description && (
        <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
          {record.description}
        </Typography.Paragraph>
      )}
    </Card>
  )

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Routes by Category</Typography.Title>
          <Space>
            <Button type="primary" onClick={() => setNewOpen(true)}>New Category</Button>
            <Button onClick={() => navigate('/gateways', { replace: true })}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        {categories.map(cat => (
          <Card
            key={cat.id}
            type="inner"
            title={cat.name}
            style={{ marginBottom: 12 }}
            extra={<Button onClick={() => setRouteOpen(cat.id)}>Cadastrar rota</Button>}
          >
            <div>
              {cat.routes.map(route => renderRouteCard(route))}
            </div>
          </Card>
        ))}
        {(!loading && categories.length === 0 && !error) && (
          <Alert type="info" message="No categories" />
        )}
        <Modal
          title="New Category"
          open={newOpen}
          onCancel={() => setNewOpen(false)}
          footer={null}
        >
          <Form
            key={newOpen ? 'new-category-open' : 'new-category-closed'}
            layout="vertical"
            onFinish={async (values) => {
              const token = sessionStorage.getItem('accessToken')
              if (!token || !id) {
                navigate('/login', { replace: true })
                return
              }
              setNewLoading(true)
              try {
                const { createGatewayCategory } = await import('../api/categories')
                await createGatewayCategory(token, id as string, values.name)
                messageApi.success('Category created')
                setNewOpen(false)
                await load()
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to create category')
              } finally {
                setNewLoading(false)
              }
            }}
          >
            <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please input the name' }]}>
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={newLoading}>Save</Button>
            </Form.Item>
          </Form>
        </Modal>
        <Modal
          title="Cadastrar rota"
          open={!!routeOpen}
          onCancel={() => setRouteOpen(null)}
          footer={null}
        >
          <Form
            key={routeOpen ? routeOpen : 'route-closed'}
            layout="vertical"
            onFinish={async (values) => {
              const token = sessionStorage.getItem('accessToken')
              if (!token || !id || !routeOpen) {
                navigate('/login', { replace: true })
                return
              }
              try {
                const { createRoute } = await import('../api/routes')
                await createRoute(token, id as string, values.name, routeOpen)
                messageApi.success('Route created')
                setRouteOpen(null)
                await load()
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to create route')
              }
            }}
          >
            <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please input the name' }]}>
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block>Save</Button>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  )
}
