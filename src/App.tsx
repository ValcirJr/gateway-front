import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import Login from './pages/Login'
import Welcome from './pages/Welcome.tsx'
import Gateways from './pages/Gateways'
import GatewayNew from './pages/GatewayNew'
import GatewayRoutes from './pages/GatewayRoutes'
import RouteConfig from './pages/RouteConfig'
import RouteSection from './pages/RouteSection'
import RouteClient from './pages/RouteClient'
import RouteResource from './pages/RouteResource'
import RouteIpaas from './pages/RouteIpaas'
import Authorizations from './pages/Authorizations'

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = sessionStorage.getItem('accessToken')
  if (!token) return <Navigate to="/login" replace />
  return children
}

function AppShell({ children }: { children: JSX.Element }) {
  const location = useLocation()
  const navigate = useNavigate()
  const token = sessionStorage.getItem('accessToken')
  const selected = location.pathname.startsWith('/authorizations') ? 'authorizations' : 'gateways'
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {token && (
        <Layout.Sider collapsible defaultCollapsed theme="dark">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selected]}
            items={[
              { key: 'gateways', label: 'Gateways', onClick: () => navigate('/gateways') },
              { key: 'authorizations', label: 'Authorizations', onClick: () => navigate('/authorizations') }
            ]}
          />
        </Layout.Sider>
      )}
      <Layout.Content>
        {children}
      </Layout.Content>
    </Layout>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/gateways" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/welcome" element={<RequireAuth><AppShell><Welcome /></AppShell></RequireAuth>} />
      <Route path="/gateways" element={<RequireAuth><AppShell><Gateways /></AppShell></RequireAuth>} />
      <Route path="/authorizations" element={<RequireAuth><AppShell><Authorizations /></AppShell></RequireAuth>} />
      <Route path="/gateways/new" element={<RequireAuth><AppShell><GatewayNew /></AppShell></RequireAuth>} />
      <Route path="/gateways/:id/routes" element={<RequireAuth><AppShell><GatewayRoutes /></AppShell></RequireAuth>} />
      <Route path="/gateways/:gatewayId/routes/:routeId" element={<RequireAuth><AppShell><RouteConfig /></AppShell></RequireAuth>} />
      <Route path="/gateways/:gatewayId/routes/:routeId/client" element={<RequireAuth><AppShell><RouteClient /></AppShell></RequireAuth>} />
      <Route path="/gateways/:gatewayId/routes/:routeId/resource" element={<RequireAuth><AppShell><RouteResource /></AppShell></RequireAuth>} />
      <Route path="/gateways/:gatewayId/routes/:routeId/ipaasResource" element={<RequireAuth><AppShell><RouteIpaas /></AppShell></RequireAuth>} />
      <Route path="/gateways/:gatewayId/routes/:routeId/:section" element={<RequireAuth><AppShell><RouteSection /></AppShell></RequireAuth>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
