import { Card, Form, Input, Button, Typography, message, Space, Select } from 'antd'
import { useNavigate } from 'react-router-dom'
import { createGateway } from '../api/gateways'
import { useEffect, useState } from 'react'
import { fetchAuthorizations } from '../api/authorizations'

export default function GatewayNew() {
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [auths, setAuths] = useState<any[]>([])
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
  const onFinish = async (values: { name: string; description: string; basePath: string; authenticationId?: string }) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }
    try {
      const body: any = {
        name: values.name,
        description: values.description,
        basePath: values.basePath
      }
      if (values.authenticationId) {
        body.authentication = { id: values.authenticationId }
      }
      await createGateway(token, body)
      messageApi.success('Gateway created')
      navigate('/gateways', { replace: true })
    } catch (e: any) {
      messageApi.error(e?.message || 'Failed to create gateway')
    }
  }
  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 520 }}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>New Gateway</Typography.Title>
          <Button onClick={() => navigate('/gateways', { replace: true })}>Cancel</Button>
        </Space>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please input the name' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Description" name="description" rules={[{ required: true, message: 'Please input the description' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Base Path" name="basePath" rules={[{ required: true, message: 'Please input the base path' }]}>
            <Input placeholder="/example" />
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
            <Button type="primary" htmlType="submit" block>Create</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
