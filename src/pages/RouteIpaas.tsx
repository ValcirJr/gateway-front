import { useEffect, useState } from 'react'
import { Card, Typography, Alert, Space, Button, message, Select, Form } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRouteDetails, updateRoute } from '../api/routes'
import { fetchApplications, fetchServices, fetchResources, fetchEnvironments, fetchAccounts } from '../api/ipaas'

export default function RouteIpaas() {
  const { gatewayId, routeId } = useParams()
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [setRoute] = useState<any | null>(null)

  const [applications, setApplications] = useState<any[]>([])
  const [servicesList, setServicesList] = useState<any[]>([])
  const [resourcesList, setResourcesList] = useState<any[]>([])
  const [environmentsList, setEnvironmentsList] = useState<any[]>([])
  const [accountsList, setAccountsList] = useState<any[]>([])

  const [form] = Form.useForm()

  const toOptions = (items: any) => {
    const list = Array.isArray(items) ? items : (items && Array.isArray(items.items) ? items.items : [])
    return list.map((i: any) => ({
    label: i.name || i.displayName || i.id,
    value: i.id
    }))
  }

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
      const [routeRes, apps] = await Promise.all([
        fetchRouteDetails(token, gatewayId, routeId),
        fetchApplications(token)
      ])
      setRoute(routeRes)
      setApplications(apps || [])
      const preset = routeRes?.ipaasResource || {}
      form.setFieldsValue({
        applicationId: preset.applicationId,
        serviceId: preset.serviceId,
        resourceId: preset.resourceId,
        environmentId: preset.environmentId,
        accountId: preset.accountId
      })
      if (preset.applicationId) {
        const services = await fetchServices(token, preset.applicationId)
        setServicesList(services || [])
      }
      if (preset.applicationId && preset.serviceId) {
        const resources = await fetchResources(token, preset.applicationId, preset.serviceId)
        setResourcesList(resources || [])
        const envs = await fetchEnvironments(token, preset.applicationId, preset.serviceId)
        setEnvironmentsList(envs || [])
      }
      if (preset.applicationId && preset.serviceId && preset.environmentId) {
        const accs = await fetchAccounts(token, preset.applicationId, preset.serviceId, preset.environmentId)
        setAccountsList(accs || [])
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load iPaaS resources')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [gatewayId, routeId])

  const onChangeApplication = async (applicationId: string) => {
    const token = sessionStorage.getItem('accessToken')!
    form.setFieldsValue({ serviceId: undefined, resourceId: undefined, environmentId: undefined, accountId: undefined })
    setServicesList([]); setResourcesList([]); setEnvironmentsList([]); setAccountsList([])
    try {
      const services = await fetchServices(token, applicationId)
      setServicesList(services || [])
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao carregar services')
    }
  }

  const onChangeService = async () => {
    const token = sessionStorage.getItem('accessToken')!
    const applicationId = form.getFieldValue('applicationId')
    const serviceId = form.getFieldValue('serviceId')
    form.setFieldsValue({ resourceId: undefined, environmentId: undefined, accountId: undefined })
    setResourcesList([]); setEnvironmentsList([]); setAccountsList([])
    try {
      const [resources, envs] = await Promise.all([
        fetchResources(token, applicationId, serviceId),
        fetchEnvironments(token, applicationId, serviceId)
      ])
      setResourcesList(resources || [])
      setEnvironmentsList(envs || [])
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao carregar resources/environments')
    }
  }

  const onChangeEnvironment = async () => {
    const token = sessionStorage.getItem('accessToken')!
    const applicationId = form.getFieldValue('applicationId')
    const serviceId = form.getFieldValue('serviceId')
    const environmentId = form.getFieldValue('environmentId')
    form.setFieldsValue({ accountId: undefined })
    setAccountsList([])
    try {
      const accs = await fetchAccounts(token, applicationId, serviceId, environmentId)
      setAccountsList(accs || [])
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao carregar accounts')
    }
  }

  const onSave = async () => {
    const token = sessionStorage.getItem('accessToken')!
    const values = form.getFieldsValue()
    const payload = { ipaasResource: values }
    try {
      const updated = await updateRoute(token, gatewayId!, routeId!, payload)
      setRoute(updated)
      messageApi.success('iPaaS Resource atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar iPaaS Resource')
    }
  }

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }} loading={loading}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>iPaaS Resource Configuration</Typography.Title>
          <Space>
            <Button onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        <Card type="inner" title="Selects" style={{ marginBottom: 12 }}>
          <Form form={form} layout="vertical">
            <Form.Item label="Application" name="applicationId" rules={[{ required: true, message: 'Selecione a application' }]}>
              <Select
                options={toOptions(applications)}
                onChange={onChangeApplication}
                placeholder="Selecione a application"
              />
            </Form.Item>
            <Form.Item label="Service" name="serviceId" rules={[{ required: true, message: 'Selecione o service' }]}>
              <Select
                options={toOptions(servicesList)}
                onChange={onChangeService}
                placeholder="Selecione o service"
                disabled={!form.getFieldValue('applicationId')}
              />
            </Form.Item>
            <Form.Item label="Resource" name="resourceId" rules={[{ required: true, message: 'Selecione o resource' }]}>
              <Select
                options={toOptions(resourcesList)}
                placeholder="Selecione o resource"
                disabled={!form.getFieldValue('serviceId')}
              />
            </Form.Item>
            <Form.Item label="Environment" name="environmentId" rules={[{ required: true, message: 'Selecione o environment' }]}>
              <Select
                options={toOptions(environmentsList)}
                onChange={onChangeEnvironment}
                placeholder="Selecione o environment"
                disabled={!form.getFieldValue('serviceId')}
              />
            </Form.Item>
            <Form.Item label="Account" name="accountId">
              <Select
                options={toOptions(accountsList)}
                placeholder="Selecione a account"
                disabled={!form.getFieldValue('environmentId')}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" onClick={onSave}>Salvar</Button>
            </Form.Item>
          </Form>
        </Card>
      </Card>
    </div>
  )
}
