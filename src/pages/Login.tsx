import { Card, Form, Input, Button, Typography, message } from 'antd'
import { useState } from 'react'
import { loginRequest } from '../api/auth'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true)
    try {
      const tokens = await loginRequest(values.username, values.password)
      sessionStorage.setItem('accessToken', tokens.accessToken)
      if (tokens.refreshToken) sessionStorage.setItem('refreshToken', tokens.refreshToken)
      navigate('/gateways', { replace: true })
    } catch (err: any) {
      messageApi.error(err?.message || 'Unable to login')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 360 }}>
        {messageContext}
        <Typography.Title level={3} style={{ marginTop: 0 }}>Login</Typography.Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item label="Username" name="username" rules={[{ required: true, message: 'Please input your username' }]}>
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please input your password' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>Sign In</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
