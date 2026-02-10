import { Result, Button, Card } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

export default function Welcome() {
  const navigate = useNavigate()
  useEffect(() => {
    if (!sessionStorage.getItem('accessToken')) navigate('/login', { replace: true })
  }, [navigate])
  const logout = () => {
    sessionStorage.clear()
    navigate('/login', { replace: true })
  }
  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 480 }}>
        <Result
          status="success"
          title="Welcome!"
          subTitle="You are signed in."
          extra={<Button type="primary" onClick={logout}>Log Out</Button>}
        />
      </Card>
    </div>
  )
}
