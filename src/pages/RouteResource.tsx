import { useEffect, useMemo, useState } from 'react'
import { Card, Typography, Alert, Space, Button, message, Form, Input, Select, Tabs, Popconfirm } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRouteDetails, updateRoute } from '../api/routes'

export default function RouteResource() {
  const { gatewayId, routeId } = useParams()
  const navigate = useNavigate()
  const [messageApi, messageContext] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState<any | null>(null)
  const [savingBody, setSavingBody] = useState(false)
  const [savingParam, setSavingParam] = useState(false)
  const [savingHeader, setSavingHeader] = useState(false)
  const [editingParamIndex, setEditingParamIndex] = useState<number | null>(null)
  const [editingHeaderIndex, setEditingHeaderIndex] = useState<number | null>(null)

  const [bodyForm] = Form.useForm()
  const [paramForm] = Form.useForm()
  const [headerForm] = Form.useForm()
  const [paramEditInitial, setParamEditInitial] = useState<any | null>(null)
  const [headerEditInitial, setHeaderEditInitial] = useState<any | null>(null)

  const typeOptions = useMemo(() => ([
    { label: 'PATH', value: 'PATH' },
    { label: 'QUERY', value: 'QUERY' }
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
      bodyForm.setFieldsValue({
        content: res?.resource?.transform?.body?.content || ''
      })
    } catch (e: any) {
      setError(e?.message || 'Failed to load resource')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [gatewayId, routeId])

  const onSaveBody = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingBody(true)
    try {
      const current = route?.resource?.transform?.body || {}
      const payload = {
        resource: {
          transform: {
            body: {
              ...current,
              content: values.content
            }
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Transform body atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar transform body')
    } finally {
      setSavingBody(false)
    }
  }

  const onAddParam = async (values: any) => {
    const token = sessionStorage.getItem('accessToken')
    if (!token || !gatewayId || !routeId) {
      navigate('/login', { replace: true })
      return
    }
    setSavingParam(true)
    try {
      const current = route?.resource?.transform?.params || []
      const newParam = {
        key: values.key,
        value: values.value,
        type: values.type
      }
      const payload = {
        resource: {
          transform: {
            params: [...current, newParam]
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      paramForm.resetFields()
      messageApi.success('Transform param adicionado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao adicionar transform param')
    } finally {
      setSavingParam(false)
    }
  }

  const onStartEditParam = (idx: number, item: any) => {
    setEditingParamIndex(idx)
    setParamEditInitial({
      key: item.key,
      value: item.value,
      type: item.type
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
      const current = route?.resource?.transform?.params || []
      const updatedList = current.map((p: any, i: number) =>
        i === editingParamIndex
          ? { key: values.key, value: values.value, type: values.type }
          : p
      )
      const payload = { resource: { transform: { params: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      setEditingParamIndex(null)
      messageApi.success('Transform param atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar transform param')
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
      const current = route?.resource?.transform?.params || []
      const updatedList = current.filter((_: any, i: number) => i !== idx)
      const payload = { resource: { transform: { params: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Transform param excluído')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao excluir transform param')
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
      const current = route?.resource?.transform?.headers || []
      const newHeader = {
        key: values.key,
        value: values.value
      }
      const payload = {
        resource: {
          transform: {
            headers: [...current, newHeader]
          }
        }
      }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      headerForm.resetFields()
      messageApi.success('Transform header adicionado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao adicionar transform header')
    } finally {
      setSavingHeader(false)
    }
  }

  const onStartEditHeader = (idx: number, item: any) => {
    setEditingHeaderIndex(idx)
    setHeaderEditInitial({
      key: item.key,
      value: item.value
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
      const current = route?.resource?.transform?.headers || []
      const updatedList = current.map((h: any, i: number) =>
        i === editingHeaderIndex
          ? { key: values.key, value: values.value }
          : h
      )
      const payload = { resource: { transform: { headers: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      setEditingHeaderIndex(null)
      messageApi.success('Transform header atualizado')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao atualizar transform header')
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
      const current = route?.resource?.transform?.headers || []
      const updatedList = current.filter((_: any, i: number) => i !== idx)
      const payload = { resource: { transform: { headers: updatedList } } }
      const updated = await updateRoute(token, gatewayId, routeId, payload)
      setRoute(updated)
      messageApi.success('Transform header excluído')
    } catch (e: any) {
      messageApi.error(e?.message || 'Falha ao excluir transform header')
    } finally {
      setSavingHeader(false)
    }
  }

  const params = route?.resource?.transform?.params || []
  const headers = route?.resource?.transform?.headers || []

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
          <Typography.Title level={3} style={{ margin: 0 }}>Resource Configuration</Typography.Title>
          <Space>
            <Button onClick={() => navigate(-1)}>Back</Button>
            <Button onClick={load}>Refresh</Button>
          </Space>
        </Space>
        {error && <Alert type="error" message={error} style={{ marginBottom: 12 }} />}
        <Card type="inner" title="Transform" style={{ marginBottom: 12 }}>
          <Tabs
            items={[
              {
                key: 'body',
                label: 'Body',
                children: (
                  <Form form={bodyForm} layout="vertical" onFinish={onSaveBody}>
                    <Form.Item label="Content" name="content">
                      <Input.TextArea rows={10} placeholder='{ "nome": "$(input.body.name)" }' />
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
                            <Typography.Text type="secondary">{p.value}</Typography.Text>
                          </Space>
                          <Space>
                            <Button size="small" onClick={() => onStartEditParam(idx, p)}>Editar</Button>
                            <Popconfirm title="Excluir este param?" onConfirm={() => onDeleteParam(idx)}>
                              <Button size="small" danger>Excluir</Button>
                            </Popconfirm>
                          </Space>
                        </Space>
                        {editingParamIndex === idx && (
                          <Form layout="vertical" onFinish={onSaveEditParam} style={{ marginTop: 12 }} initialValues={paramEditInitial || undefined}>
                            <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                              <Input />
                            </Form.Item>
                            <Form.Item label="Value" name="value" rules={[{ required: true, message: 'Informe o value' }]}>
                              <Input />
                            </Form.Item>
                            <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Informe o type' }]}>
                              <Select options={typeOptions} />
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
                      <Form form={paramForm} layout="vertical" onFinish={onAddParam}>
                        <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                          <Input placeholder="id" />
                        </Form.Item>
                        <Form.Item label="Value" name="value" rules={[{ required: true, message: 'Informe o value' }]}>
                          <Input placeholder='$(input.body.id)' />
                        </Form.Item>
                        <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Informe o type' }]}>
                          <Select options={typeOptions} />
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
                            <Typography.Text type="secondary">{h.value}</Typography.Text>
                          </Space>
                          <Space>
                            <Button size="small" onClick={() => onStartEditHeader(idx, h)}>Editar</Button>
                            <Popconfirm title="Excluir este header?" onConfirm={() => onDeleteHeader(idx)}>
                              <Button size="small" danger>Excluir</Button>
                            </Popconfirm>
                          </Space>
                        </Space>
                        {editingHeaderIndex === idx && (
                          <Form layout="vertical" onFinish={onSaveEditHeader} style={{ marginTop: 12 }} initialValues={headerEditInitial || undefined}>
                            <Form.Item label="Key" name="key" rules={[{ required: true, message: 'Informe a key' }]}>
                              <Input />
                            </Form.Item>
                            <Form.Item label="Value" name="value" rules={[{ required: true, message: 'Informe o value' }]}>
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
                          <Input placeholder="ativo" />
                        </Form.Item>
                        <Form.Item label="Value" name="value" rules={[{ required: true, message: 'Informe o value' }]}>
                          <Input placeholder='$(input.body.active)' />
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
