import { useEffect, useState } from 'react'
import { Card, Typography, Alert, Table, Space, Button, message, Modal, Form, Input, Select, Popconfirm } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { fetchAuthorizations, createAuthorization, updateAuthorization, deleteAuthorization, type AuthorizationItem } from '../api/authorizations'

export default function Authorizations() {
  const [messageApi, messageContext] = message.useMessage()
  const [data, setData] = useState<AuthorizationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const [newOpen, setNewOpen] = useState(false)
  const [newLoading, setNewLoading] = useState(false)
  const [newForm] = Form.useForm()
  const [tokenOpen, setTokenOpen] = useState(false)
  const [createdToken, setCreatedToken] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editForm] = Form.useForm()
  const [editRecord, setEditRecord] = useState<AuthorizationItem | null>(null)

  const load = async () => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetchAuthorizations(token)
      const items = Array.isArray(res) ? res : (res?.items || [])
      setData(items)
    } catch (e: any) {
      setError(e?.message || 'Failed to load authorizations')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', sorter: (a: any, b: any) => a.name.localeCompare(b.name) },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Used By', dataIndex: 'usedBy', key: 'usedBy', sorter: (a: any, b: any) => a.usedBy - b.usedBy },
    { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (v: string) => new Date(v).toLocaleString() },
    {
      title: '',
      key: 'actions',
      render: (_: any, record: AuthorizationItem) => (
        <Space>
          <Button
            type="text"
            shape="circle"
            aria-label="Edit"
            icon={<EditOutlined />}
            onClick={() => {
              setEditRecord(record)
              setEditOpen(true)
              editForm.setFieldsValue({ name: record.name })
            }}
          />
          <Popconfirm
            title="Delete this authorization?"
            okText="Delete"
            cancelText="Cancel"
            onConfirm={async () => {
              const token = sessionStorage.getItem('accessToken')
              if (!token) {
                navigate('/login', { replace: true })
                return
              }
              let tenantId = ''
              try {
                const parts = token.split('.')
                if (parts.length >= 2) {
                  const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
                  const json = JSON.parse(atob(b64))
                  tenantId = json?.tenantId || json?.companyId || ''
                }
              } catch {}
              try {
                await deleteAuthorization(token, record.id, tenantId || undefined)
                messageApi.success('Authorization deleted')
                await load()
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to delete authorization')
              }
            }}
          >
            <Button type="text" danger shape="circle" aria-label="Delete" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Authorizations</Typography.Title>
          <Space>
            <Button type="primary" onClick={() => setNewOpen(true)}>New Authorization</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        <Table
          rowKey="id"
          columns={columns as any}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
        <Modal
          title="New Authorization"
          open={newOpen}
          onCancel={() => setNewOpen(false)}
          footer={null}
        >
          <Form
            form={newForm}
            layout="vertical"
            onFinish={async (values) => {
              const token = sessionStorage.getItem('accessToken')
              if (!token) {
                navigate('/login', { replace: true })
                return
              }
              let tenantId = ''
              try {
                const parts = token.split('.')
                if (parts.length >= 2) {
                  const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
                  const json = JSON.parse(atob(b64))
                  tenantId = json?.tenantId || json?.companyId || ''
                }
              } catch {}
              if (!tenantId) {
                messageApi.error('Missing tenant id')
                return
              }
              setNewLoading(true)
              try {
                const input: any = { name: values.name, type: values.type }
                if (values.type === 'BASIC') {
                  input.userName = values.userName
                  input.password = values.password
                }
                const res = await createAuthorization(token, tenantId, input)
                if (values.type === 'API_KEY' && res?.token) {
                  setCreatedToken(res.token)
                  setTokenOpen(true)
                } else {
                  messageApi.success('Authorization created')
                }
                setNewOpen(false)
                newForm.resetFields()
                await load()
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to create authorization')
              } finally {
                setNewLoading(false)
              }
            }}
          >
            <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Select type' }]}>
              <Select options={[{ label: 'BASIC', value: 'BASIC' }, { label: 'API_KEY', value: 'API_KEY' }]} />
            </Form.Item>
            <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Enter name' }]}>
              <Input />
            </Form.Item>
            <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
              {({ getFieldValue }) => (
                <>
                  {getFieldValue('type') === 'BASIC' && (
                    <>
                      <Form.Item label="Username" name="userName" rules={[{ required: true, message: 'Enter username' }]}>
                        <Input />
                      </Form.Item>
                      <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter password' }]}>
                        <Input.Password />
                      </Form.Item>
                    </>
                  )}
                </>
              )}
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={newLoading}>Create</Button>
            </Form.Item>
          </Form>
        </Modal>
        <Modal
          title="API Key Token"
          open={tokenOpen}
          onCancel={() => { setTokenOpen(false); setCreatedToken(null) }}
          footer={<Button type="primary" onClick={() => { setTokenOpen(false); setCreatedToken(null) }}>OK</Button>}
        >
          <Typography.Paragraph>
            Copy and store this token. It will be shown only once.
          </Typography.Paragraph>
          <Card>
            <Typography.Text strong>{createdToken}</Typography.Text>
          </Card>
          <Space style={{ marginTop: 12 }}>
            <Button onClick={() => { if (createdToken) navigator.clipboard.writeText(createdToken) }}>Copy</Button>
          </Space>
        </Modal>
        <Modal
          title="Edit Authorization"
          open={editOpen}
          onCancel={() => setEditOpen(false)}
          footer={null}
        >
          <Form
            form={editForm}
            key={editRecord?.id || 'edit'}
            layout="vertical"
            onFinish={async (values) => {
              const token = sessionStorage.getItem('accessToken')
              if (!token || !editRecord) {
                navigate('/login', { replace: true })
                return
              }
              setEditLoading(true)
              try {
                const input: any = {}
                if (values.name) input.name = values.name
                if (editRecord.type === 'BASIC') {
                  input.userName = values.userName
                  input.password = values.password
                }
                await updateAuthorization(token, editRecord.id, input)
                messageApi.success('Authorization updated')
                setEditOpen(false)
                editForm.resetFields()
                setEditRecord(null)
                await load()
              } catch (e: any) {
                messageApi.error(e?.message || 'Failed to update authorization')
              } finally {
                setEditLoading(false)
              }
            }}
          >
            <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Enter name' }]}>
              <Input />
            </Form.Item>
            {editRecord?.type === 'BASIC' && (
              <>
                <Form.Item label="Username" name="userName" rules={[{ required: true, message: 'Enter username' }]}>
                  <Input />
                </Form.Item>
                <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Enter password' }]}>
                  <Input.Password />
                </Form.Item>
              </>
            )}
            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={editLoading}>Save</Button>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  )
}
