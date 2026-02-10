import { useEffect, useState } from 'react'
import { Table, Card, Typography, Button, Space, Alert, Switch, message, Modal, Form, Input, Select } from 'antd'
import { EditOutlined, StarFilled, StarOutlined } from '@ant-design/icons'
import { fetchGateways, patchGatewayEnabled, patchGatewayFavorite, updateGateway } from '../api/gateways'
import { fetchAuthorizations } from '../api/authorizations'
import type { Gateway } from '../api/gateways'
import { useNavigate } from 'react-router-dom'

export default function Gateways() {
  const [messageApi, messageContext] = message.useMessage()
  const [data, setData] = useState<Gateway[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const load = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    setLoading(true)
    setError(null)
    try {
      const list = await fetchGateways(token)
      setData(list)
    } catch (e: any) {
      setError(e?.message || 'Failed to load gateways')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])
  useEffect(() => {
    const run = async () => {
      const token = sessionStorage.getItem('accessToken')
      if (!token) return
      try {
        const res = await fetchAuthorizations(token)
        const items = Array.isArray(res) ? res : (res?.items || [])
        setAuths(items)
      } catch {}
    }
    run()
  }, [])

  const [updating, setUpdating] = useState<Record<string, boolean>>({})
  const [editOpen, setEditOpen] = useState(false)
  const [editRecord, setEditRecord] = useState<Gateway | null>(null)
  const [editLoading, setEditLoading] = useState(false)
  const [auths, setAuths] = useState<any[]>([])
  useEffect(() => {}, [editOpen, editRecord])
  const onToggleEnabled = async (record: Gateway, checked: boolean) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    setUpdating((u) => ({ ...u, [record.id]: true }))
    const prev = record.enabled
    setData((ds) => ds.map((it) => it.id === record.id ? { ...it, enabled: checked } : it))
    try {
      await patchGatewayEnabled(token, record.id, checked)
    } catch (e: any) {
      setData((ds) => ds.map((it) => it.id === record.id ? { ...it, enabled: prev } : it))
      messageApi.error(e?.message || 'Failed to update gateway')
    } finally {
      setUpdating((u) => ({ ...u, [record.id]: false }))
    }
  }
  const onToggleFavorite = async (record: Gateway, checked: boolean) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    setUpdating((u) => ({ ...u, [record.id]: true }))
    const prev = record.favorite
    setData((ds) => ds.map((it) => it.id === record.id ? { ...it, favorite: checked } : it))
    try {
      await patchGatewayFavorite(token, record.id, checked)
    } catch (e: any) {
      setData((ds) => ds.map((it) => it.id === record.id ? { ...it, favorite: prev } : it))
      messageApi.error(e?.message || 'Failed to update gateway')
    } finally {
      setUpdating((u) => ({ ...u, [record.id]: false }))
    }
  }

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', sorter: (a: any, b: any) => a.name.localeCompare(b.name) },
    { title: 'Description', dataIndex: 'description', key: 'description', sorter: (a: any, b: any) => (a.description || '').localeCompare(b.description || '') },
    { title: 'Base Path', dataIndex: 'basePath', key: 'basePath', sorter: (a: any, b: any) => (a.basePath || '').localeCompare(b.basePath || '') },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => new Date(v).toLocaleString(),
      sorter: (a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    },
    {
      title: 'Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (v: string) => new Date(v).toLocaleString(),
      sorter: (a: any, b: any) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
    },
    {
      title: 'Enabled',
      key: 'enabled',
      filters: [{ text: 'Yes', value: true }, { text: 'No', value: false }],
      onFilter: (value: any, record: Gateway) => record.enabled === value,
      render: (_: any, record: Gateway) => (
        <Switch
          checked={record.enabled}
          disabled={!!updating[record.id]}
          onChange={(checked) => onToggleEnabled(record, checked)}
        />
      )
    },
    {
      title: 'Favorite',
      key: 'favorite',
      filters: [{ text: 'Yes', value: true }, { text: 'No', value: false }],
      onFilter: (value: any, record: Gateway) => record.favorite === value,
      render: (_: any, record: Gateway) => {
        const Icon = record.favorite ? StarFilled : StarOutlined
        return (
          <Button
            type="text"
            shape="circle"
            icon={<Icon style={{ color: record.favorite ? 'gold' : undefined }} />}
            aria-label="Favorite"
            disabled={!!updating[record.id]}
            onClick={() => onToggleFavorite(record, !record.favorite)}
          />
        )
      }
    },
    {
      title: '',
      key: 'edit',
      render: (_: any, record: Gateway) => (
        <Button
          type="text"
          shape="circle"
          icon={<EditOutlined />}
          onClick={() => {
            setEditRecord(record)
            setEditOpen(true)
          }}
        />
      )
    }
  ]

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Gateways</Typography.Title>
          <Space>
            <Button onClick={() => navigate('/gateways/new')}>New Gateway</Button>
            <Button onClick={load}>Refresh</Button>
            <Button type="primary" onClick={() => { sessionStorage.clear(); navigate('/login', { replace: true }) }}>Log Out</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        <Table
          rowKey="id"
          columns={columns as any}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 10 }}
          onRow={(record) => ({
            onClick: (e) => {
              const t = e.target as HTMLElement
              if (t.closest('button') || t.closest('.ant-switch')) return
              navigate(`/gateways/${record.id}/routes`)
            }
          })}
        />
        <Modal
          title="Edit Gateway"
          open={editOpen}
          onCancel={() => setEditOpen(false)}
          footer={null}
        >
          <Form
            key={editRecord?.id || 'edit'}
            layout="vertical"
            initialValues={{
              name: editRecord?.name,
              description: editRecord?.description,
              basePath: editRecord?.basePath,
              authenticationId: editRecord?.authenticationId || undefined
            }}
            onFinish={async (values) => {
              if (!editRecord) return
              const token = sessionStorage.getItem('accessToken')
              if (!token) {
                navigate('/login', { replace: true })
                return
              }
              setEditLoading(true)
              try {
                const body: any = {
                  name: values.name,
                  description: values.description,
                  basePath: values.basePath
                }
                if (values.authenticationId) {
                  body.authentication = { id: values.authenticationId }
                } else {
                  body.authentication = null
                }
                const updated = await updateGateway(token, editRecord.id, body)
                setData((ds) => ds.map((it) => it.id === editRecord.id ? { ...it, ...updated } : it))
                messageApi.success('Gateway updated')
                setEditOpen(false)
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to update gateway')
              } finally {
                setEditLoading(false)
              }
            }}
          >
            <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please input the name' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please input the description' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Base Path" name="basePath" rules={[{ required: true, message: 'Please input the base path' }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Authentication" name="authenticationId">
              <Select
                allowClear
                placeholder="Select an authorization"
                options={(auths || []).map((a: any) => ({
                  label: `${a.name} — ${a.type}`,
                  value: a.id
                }))}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={editLoading}>Save</Button>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  )
}
