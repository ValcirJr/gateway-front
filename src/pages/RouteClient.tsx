import { useEffect, useMemo, useState } from 'react'
import { Card, Typography, Alert, Space, Button, message, Form, Input, Select, Tabs, Switch, Popconfirm } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRouteDetails, updateRoute } from '../api/routes'
import { fetchAuthorizations } from '../api/authorizations'

export default function RouteClient() {
  const { gatewayId, routeId } = useParams()
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState<any | null>(null)
  const [savingMeta, setSavingMeta] = useState(false)
  const [savingBody, setSavingBody] = useState(false)
  const [savingParam, setSavingParam] = useState(false)
  const [savingHeader, setSavingHeader] = useState(false)
  const [savingAuth, setSavingAuth] = useState(false)
  const [editingParamIndex, setEditingParamIndex] = useState<number | null>(null)
  const [editingHeaderIndex, setEditingHeaderIndex] = useState<number | null>(null)

  const [metaForm] = Form.useForm()
  const [bodyForm] = Form.useForm()
  const [paramForm] = Form.useForm()
  const [headerForm] = Form.useForm()
  const [authForm] = Form.useForm()
  const [paramEditInitial, setParamEditInitial] = useState<any | null>(null)
  const [headerEditInitial, setHeaderEditInitial] = useState<any | null>(null)
  const [auths, setAuths] = useState<any[]>([])

  const methodOptions = useMemo(() => ([
    { label: 'GET', value: 'GET' },
    { label: 'POST', value: 'POST' },
    { label: 'PATCH', value: 'PATCH' },
    { label: 'PUT', value: 'PUT' },
    { label: 'DELETE', value: 'DELETE' }
  ]), [])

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
      metaForm.setFieldsValue({
        path: res?.client?.path || '',
        method: res?.client?.method || 'GET'
      })
      bodyForm.setFieldsValue({
        content: res?.client?.input?.body?.content || ''
      })
      try {
        const authRes = await fetchAuthorizations(token)
        const items = Array.isArray(authRes) ? authRes : (authRes?.items || [])
        setAuths(items)
        authForm.setFieldsValue({
          authenticationId: res?.client?.authentication?.id || undefined
        })
      } catch {}
    } catch (e: any) {
      setError(e?.message || 'Failed to load route client')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [gatewayId, routeId])

  const onSaveMeta = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingMeta(true)
    try {
      const payload = { client: { path: values.path, method: values.method } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Client atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar client')
    } finally {
      setSavingMeta(false)
    }
  }

  const onSaveBody = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingBody(true)
    try {
      const current = route?.client?.input?.body || {}
      const payload = {
        client: {
          input: {
            body: {
              ...current,
              content: values.content
            }
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Body atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar body')
    } finally {
      setSavingBody(false)
    }
  }

  const onSaveAuth = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingAuth(true)
    try {
      const payload: any = { client: {} }
      if (values.authenticationId) {
        payload.client.authentication = { id: values.authenticationId }
      } else {
        payload.client.authentication = null
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Autenticação atualizada')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar autenticação')
    } finally {
      setSavingAuth(false)
    }
  }

  // handled via onValuesChange on each form to avoid useForm warning when form isn't mounted

  const onAddParam = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingParam(true)
    try {
      const current = route?.client?.input?.params || []
      const newParam = {
        key: values.key,
        keyType: values.keyType || 'string',
        required: values.type === 'PATH' ? true : !!values.required,
        type: values.type,
        description: values.description || '',
        example: values.example || ''
      }
      const payload = {
        client: {
          input: {
            params: [...current, newParam]
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      paramForm.resetFields()
      messageApi.success('Param adicionado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao adicionar param')
    } finally {
      setSavingParam(false)
    }
  }

  const onStartEditParam = (idx: number, item: any) => {
    setEditingParamIndex(idx)
    setParamEditInitial({
      key: item.key,
      keyType: item.keyType || 'string',
      required: !!item.required,
      type: item.type,
      description: item.description || '',
      example: item.example || ''
    })
  }

  const onSaveEditParam = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    if (editingParamIndex === null) return
    setSavingParam(true)
    try {
      const current = route?.client?.input?.params || []
      const updatedList = current.map((p: any, i: number) =>
        i === editingParamIndex
          ? {
              key: values.key,
              keyType: values.keyType || 'string',
              required: values.type === 'PATH' ? true : !!values.required,
              type: values.type,
              description: values.description || '',
              example: values.example || ''
            }
          : p
      )
      const payload = { client: { input: { params: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      setEditingParamIndex(null)
      messageApi.success('Param atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar param')
    } finally {
      setSavingParam(false)
    }
  }

  const onDeleteParam = async (idx: number) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingParam(true)
    try {
      const current = route?.client?.input?.params || []
      const updatedList = current.filter((_: any, i: number) => i !== idx)
      const payload = { client: { input: { params: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Param excluído')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao excluir param')
    } finally {
      setSavingParam(false)
    }
  }

  const onAddHeader = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingHeader(true)
    try {
      const current = route?.client?.input?.headers || []
      const newHeader = {
        key: values.key,
        required: !!values.required,
        description: values.description || '',
        example: values.example || ''
      }
      const payload = {
        client: {
          input: {
            headers: [...current, newHeader]
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      headerForm.resetFields()
      messageApi.success('Header adicionado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao adicionar header')
    } finally {
      setSavingHeader(false)
    }
  }

  const onStartEditHeader = (idx: number, item: any) => {
    setEditingHeaderIndex(idx)
    setHeaderEditInitial({
      key: item.key,
      required: !!item.required,
      description: item.description || '',
      example: item.example || ''
    })
  }

  const onSaveEditHeader = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    if (editingHeaderIndex === null) return
    setSavingHeader(true)
    try {
      const current = route?.client?.input?.headers || []
      const updatedList = current.map((h: any, i: number) =>
        i === editingHeaderIndex
          ? {
              key: values.key,
              required: !!values.required,
              description: values.description || '',
              example: values.example || ''
            }
          : h
      )
      const payload = { client: { input: { headers: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      setEditingHeaderIndex(null)
      messageApi.success('Header atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar header')
    } finally {
      setSavingHeader(false)
    }
  }

  const onDeleteHeader = async (idx: number) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingHeader(true)
    try {
      const current = route?.client?.input?.headers || []
      const updatedList = current.filter((_: any, i: number) => i !== idx)
      const payload = { client: { input: { headers: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Header excluído')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao excluir header')
    } finally {
      setSavingHeader(false)
    }
  }

  const params = route?.client?.input?.params || []
  const headers = route?.client?.input?.headers || []

  const typeColor = (t: string) => {
    const k = (t || '').toUpperCase()
    if (k === 'PATH') return '#f59e0b'
    if (k === 'QUERY') return '#3b82f6'
    return '#64748b'
  }

  return (
    <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', background: '#0f172a' }}>
      <Card style={{ width: 'min(1100px, 95vw)' }} loading={loading}>
        {messageContext}
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
          <Typography.Title level={3} style={{ margin: 0 }}>Client Configuration</Typography.Title>
          <Space>
            <Button onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        <Card type="inner" title="Path & Method" style={{ marginBottom: 12 }}>
          <Form form={metaForm} layout="vertical" onFinish={onSaveMeta}>
            <Form.Item label="Path" name="path" rules={[{ required: true, message: 'Informe o path' }]}>
              <Input placeholder="/exemplo" />
            </Form.Item>
            <Form.Item label="Method" name="method" rules={[{ required: true, message: 'Informe o method' }]}>
              <Select options={methodOptions} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={savingMeta}>Salvar</Button>
            </Form.Item>
          </Form>
        </Card>

        <Card type="inner" title="Authentication" style={{ marginBottom: 12 }}>
          <Form form={authForm} layout="vertical" onFinish={onSaveAuth}>
            <Form.Item label="Authorization" name="authenticationId">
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
              <Button type="primary" htmlType="submit" loading={savingAuth}>Salvar</Button>
            </Form.Item>
          </Form>
        </Card>

        <Card type="inner" title="Input" style={{ marginBottom: 12 }}>
          <Tabs
            items={[
              {
                key: 'body',
                label: 'Body',
                children: (
                  <Form form={bodyForm} layout="vertical" onFinish={onSaveBody}>
                    <Form.Item label="Content" name="content">
                      <Input.TextArea rows={10} placeholder='{ "example": 123 }' />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" loading={savingBody}>Salvar</Button>
                    </Form.Item>
                  </Form>
                )
              },
              {
                key: 'params',
                label: 'Params',
                children: (
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {params.length === 0 && <Alert type="info" message="Sem params" />}
                    {params.map((p: any, idx: number) => (
                      <Card key={`${p.key}-${p.type}-${idx}`} type="inner">
                        <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                          <Space>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '0 10px',
                                height: 22,
                                lineHeight: '22px',
                                borderRadius: 9999,
                                background: typeColor(p.type),
                                color: '#fff',
                                fontWeight: 600
                              }}
                            >
                              {p.type}
                            </span>
                            <Typography.Text strong>{p.key}</Typography.Text>
                            <Typography.Text type="secondary">{p.keyType}</Typography.Text>
                            {p.required && <Typography.Text type="secondary">• required</Typography.Text>}
                          </Space>
                          <Space>
                            {p.example && <Typography.Text type="secondary">{p.example}</Typography.Text>}
                            <Button size="small" onClick={() => onStartEditParam(idx, p)}>Editar</Button>
                            <Popconfirm title="Excluir este param?" onConfirm={() => onDeleteParam(idx)}>
                              <Button size="small" danger>Excluir</Button>
                            </Popconfirm>
                          </Space>
                        </Space>
                        {p.description && (
                          <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
                            {p.description}
                          </Typography.Paragraph>
                        )}
                        {editingParamIndex === idx && (
                          <Form
                            layout="vertical"
                            onFinish={onSaveEditParam}
                            style={{ marginTop: 12 }}
                            initialValues={paramEditInitial || undefined}
                          >
                            <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                              <Input />
                            </Form.Item>
                            <Form.Item label="Key type" name="keyType">
                              <Input />
                            </Form.Item>
                            <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Informe o type' }]}>
                              <Select options={[{ label: 'PATH', value: 'PATH' }, { label: 'QUERY', value: 'QUERY' }]} />
                            </Form.Item>
                            <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
                              {({ getFieldValue }) => (
                                <Form.Item label="Required" name="required" valuePropName="checked">
                                  <Switch disabled={getFieldValue('type') === 'PATH'} />
                                </Form.Item>
                              )}
                            </Form.Item>
                            <Form.Item label="Description" name="description">
                              <Input />
                            </Form.Item>
                            <Form.Item label="Example" name="example">
                              <Input />
                            </Form.Item>
                            <Form.Item>
                              <Space>
                                <Button type="primary" htmlType="submit" loading={savingParam}>Salvar</Button>
                                <Button onClick={() => setEditingParamIndex(null)}>Cancelar</Button>
                              </Space>
                            </Form.Item>
                          </Form>
                        )}
                      </Card>
                    ))}
                    <Card type="inner" title="Adicionar Param">
                      <Form
                        form={paramForm}
                        layout="vertical"
                        onFinish={onAddParam}
                        onValuesChange={(changed) => {
                          if (changed?.type === 'PATH') {
                            paramForm.setFieldsValue({ required: true })
                          }
                        }}
                      >
                        <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                          <Input placeholder="version" />
                        </Form.Item>
                        <Form.Item label="Key type" name="keyType">
                          <Input placeholder="string" />
                        </Form.Item>
                        <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Informe o type' }]}>
                          <Select options={[{ label: 'PATH', value: 'PATH' }, { label: 'QUERY', value: 'QUERY' }]} />
                        </Form.Item>
                        <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
                          {({ getFieldValue }) => (
                            <Form.Item label="Required" name="required" valuePropName="checked">
                              <Switch disabled={getFieldValue('type') === 'PATH'} />
                            </Form.Item>
                          )}
                        </Form.Item>
                        <Form.Item label="Description" name="description">
                          <Input placeholder="Descrição" />
                        </Form.Item>
                        <Form.Item label="Example" name="example">
                          <Input placeholder="exemplo" />
                        </Form.Item>
                        <Form.Item>
                          <Button type="primary" htmlType="submit" loading={savingParam}>Adicionar</Button>
                        </Form.Item>
                      </Form>
                    </Card>
                  </Space>
                )
              },
              {
                key: 'headers',
                label: 'Headers',
                children: (
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {headers.length === 0 && <Alert type="info" message="Sem headers" />}
                    {headers.map((h: any, idx: number) => (
                      <Card key={`${h.key}-${idx}`} type="inner">
                        <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                          <Space>
                            <Typography.Text strong>{h.key}</Typography.Text>
                            {h.required && <Typography.Text type="secondary">• required</Typography.Text>}
                          </Space>
                          <Space>
                            {h.example && <Typography.Text type="secondary">{h.example}</Typography.Text>}
                            <Button size="small" onClick={() => onStartEditHeader(idx, h)}>Editar</Button>
                            <Popconfirm title="Excluir este header?" onConfirm={() => onDeleteHeader(idx)}>
                              <Button size="small" danger>Excluir</Button>
                            </Popconfirm>
                          </Space>
                        </Space>
                        {h.description && (
                          <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
                            {h.description}
                          </Typography.Paragraph>
                        )}
                        {editingHeaderIndex === idx && (
                          <Form layout="vertical" onFinish={onSaveEditHeader} style={{ marginTop: 12 }} initialValues={headerEditInitial || undefined}>
                            <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                              <Input />
                            </Form.Item>
                            <Form.Item label="Required" name="required" valuePropName="checked">
                              <Switch />
                            </Form.Item>
                            <Form.Item label="Description" name="description">
                              <Input />
                            </Form.Item>
                            <Form.Item label="Example" name="example">
                              <Input />
                            </Form.Item>
                            <Form.Item>
                              <Space>
                                <Button type="primary" htmlType="submit" loading={savingHeader}>Salvar</Button>
                                <Button onClick={() => setEditingHeaderIndex(null)}>Cancelar</Button>
                              </Space>
                            </Form.Item>
                          </Form>
                        )}
                      </Card>
                    ))}
                    <Card type="inner" title="Adicionar Header">
                      <Form form={headerForm} layout="vertical" onFinish={onAddHeader}>
                        <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                          <Input placeholder="Authorization" />
                        </Form.Item>
                        <Form.Item label="Required" name="required" valuePropName="checked">
                          <Switch />
                        </Form.Item>
                        <Form.Item label="Description" name="description">
                          <Input placeholder="Descrição" />
                        </Form.Item>
                        <Form.Item label="Example" name="example">
                          <Input placeholder="exemplo" />
                        </Form.Item>
                        <Form.Item>
                          <Button type="primary" htmlType="submit" loading={savingHeader}>Adicionar</Button>
                        </Form.Item>
                      </Form>
                    </Card>
                  </Space>
                )
              }
            ]}
          />
        </Card>
      </Card>
    </div>
  )
}
