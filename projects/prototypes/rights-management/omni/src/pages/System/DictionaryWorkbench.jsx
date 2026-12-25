import React, { useState } from 'react'
import { Alert, Button, Card, Empty, Form, Input, InputNumber, Modal, Space, Table, message } from 'antd'

// Existing order examples, deduplicated. Other enumerations await source data.
const initialTypes = [
  { key: 'orders', name: '办理订单状态', type: 'combo_order_status' },
  { key: 'phone', name: '号码控制', type: 'phone_control_type' },
  { key: 'period', name: '计费周期', type: 'cost_period' },
  { key: 'active', name: '上下线状态', type: 'active_status' },
  { key: 'time', name: '生效时间', type: 'active_time_type' },
]
const initialEntries = ['未处理', '办理中', '生效中', '失败', '已到期', '已退订'].map((label, index) => ({
  key: `order-${index}`, dictType: 'combo_order_status', sort: index, keyValue: String(index), label,
}))

export default function DictionaryWorkbench() {
  const [types, setTypes] = useState(initialTypes)
  const [entries, setEntries] = useState(initialEntries)
  const [selectedKey, setSelectedKey] = useState('orders')
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [page, setPage] = useState(1)
  const [form] = Form.useForm()
  const [notice, noticeContext] = message.useMessage({ maxCount: 1 })
  const selected = types.find(type => type.key === selectedKey)
  const visibleEntries = entries.filter(entry => entry.dictType === selected?.type).sort((a, b) => a.sort - b.sort)
  function selectType(record) { setSelectedKey(record.key); setPage(1) }
  function openEditor(kind, record = null) {
    form.resetFields()
    form.setFieldsValue(record || (kind === 'entry' ? { sort: visibleEntries.length } : {}))
    setEditor({ kind, record })
  }
  async function save() {
    let values
    try { values = await form.validateFields() } catch { return }
    if (editor.kind === 'type') {
      const record = { ...values, key: editor.record?.key || crypto.randomUUID() }
      setTypes(current => editor.record ? current.map(type => type.key === record.key ? record : type) : [...current, record])
      setSelectedKey(record.key)
    } else {
      const record = { ...values, dictType: selected.type, key: editor.record?.key || crypto.randomUUID() }
      setEntries(current => editor.record ? current.map(entry => entry.key === record.key ? record : entry) : [...current, record])
    }
    setPage(1); setEditor(null)
    notice.success('已更新本次演示，刷新页面后恢复示例数据')
  }
  function removeType(record) {
    if (entries.some(entry => entry.dictType === record.type)) { notice.warning('此类型仍有字典项，请先删除字典项'); return }
    const remaining = types.filter(type => type.key !== record.key)
    setTypes(remaining)
    if (selectedKey === record.key) setSelectedKey(remaining[0]?.key)
    setPage(1); notice.success('已删除演示字典类型')
  }
  const typeColumns = [
    { title: '字典名称', dataIndex: 'name', width: 160, render: (_, record) =>
      <Button type="link" aria-pressed={selectedKey === record.key} onClick={() => selectType(record)}>{record.name}</Button> },
    { title: '字典类型', dataIndex: 'type', width: 200 },
    { title: '操作', width: 150, render: (_, record) => <Space>
      <Button size="small" aria-label={`编辑类型：${record.name}`} onClick={() => openEditor('type', record)}>编辑</Button>
      <Button size="small" danger aria-label={`删除类型：${record.name}`} onClick={() => setDeleting({kind:'type', record})}>删除</Button>
    </Space> },
  ]
  const entryColumns = [
    { title: '排序', dataIndex: 'sort', width: 70 },
    { title: '字典键值', dataIndex: 'keyValue', width: 110 },
    { title: '字典标签', dataIndex: 'label', width: 170 },
    { title: '操作', width: 150, render: (_, record) => <Space>
      <Button size="small" aria-label={`编辑字典项：${record.label}`} onClick={() => openEditor('entry', record)}>编辑</Button>
      <Button size="small" danger aria-label={`删除字典项：${record.label}`} onClick={() => setDeleting({kind:'entry', record})}>删除</Button>
    </Space> },
  ]
  const isType = editor?.kind === 'type'
  return <section aria-labelledby="dictionary-title">
    {noticeContext}
    <h2 id="dictionary-title">字典设置</h2>
    <Alert type="info" showIcon message="交互演示：选择类型查看对应字典项。修改仅在当前页面生效，刷新后恢复。" style={{ marginBottom: 24 }} />
    <div className="rm-dictionary-columns">
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, margin: 0 }}>字典类型</h3>
          <Button type="primary" onClick={() => openEditor('type')}>新增字典类型</Button>
        </div>
        <Table columns={typeColumns} dataSource={types} pagination={false} rowKey="key" scroll={{ x: 510 }}
          onRow={record => ({ style: { background: selectedKey === record.key ? 'var(--rm-primary-soft)' : undefined } })} />
      </Card>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, margin: 0 }} aria-live="polite">{selected ? `${selected.name} · 字典项` : '字典项'}</h3>
          <Button type="primary" disabled={!selected} onClick={() => openEditor('entry')}>新增字典项</Button>
        </div>
        {selected && <p style={{ color: 'var(--rm-text-secondary)', overflowWrap: 'anywhere' }}>类型编码：{selected.type}</p>}
        <Table columns={entryColumns} dataSource={visibleEntries} rowKey="key" scroll={{ x: 500 }}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={selected ? '此类型暂无示例字典项，可点击“新增字典项”体验配置。' : '请先新增字典类型。'} /> }}
          pagination={{ current: page, pageSize: 8, onChange: setPage, showSizeChanger: false, showTotal: total => `共 ${total} 条` }} />
      </Card>
    </div>
    <Modal open={Boolean(deleting)} title={`删除“${deleting?.record.name || deleting?.record.label || ''}”？`} onCancel={() => setDeleting(null)} okText="删除" cancelText="取消" okButtonProps={{danger:true}} onOk={() => {
      if(deleting.kind==='type')removeType(deleting.record)
      else {
        setEntries(current=>current.filter(entry=>entry.key!==deleting.record.key));setPage(1);notice.success('已删除演示字典项')
      }
      setDeleting(null)
    }}><p>只影响本次演示，刷新页面后恢复。含有字典项的类型不能删除。</p></Modal>
    <Modal open={Boolean(editor)} title={`${editor?.record ? '编辑' : '新增'}${isType ? '字典类型' : '字典项'}`} onCancel={() => setEditor(null)} onOk={save} okText="保存" cancelText="取消">
      <Form form={form} layout="vertical" preserve={false}>
        {isType ? <>
          <Form.Item name="name" label="字典名称" rules={[{ required: true, whitespace: true, message: '请输入字典名称' }]}><Input maxLength={40} /></Form.Item>
          <Form.Item name="type" label="类型编码" extra={editor?.record ? '编码作为字典项的关联标识，创建后保持不变。' : '使用字母、数字和下划线，以字母开头。'} rules={[
            { required: true, pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: '请输入有效的类型编码' },
            { validator: (_, value) => types.some(type => type.type === value && type.key !== editor?.record?.key) ? Promise.reject(new Error('类型编码已存在')) : Promise.resolve() },
          ]}><Input disabled={Boolean(editor?.record)} maxLength={60} /></Form.Item>
        </> : <>
          <p>所属类型：{selected?.name}</p>
          <Form.Item name="keyValue" label="字典键值" normalize={value => value.trim()} rules={[
            { required: true, whitespace: true, message: '请输入字典键值' },
            { validator: (_, value) => visibleEntries.some(entry => entry.keyValue === value && entry.key !== editor?.record?.key) ? Promise.reject(new Error('此类型下的键值已存在')) : Promise.resolve() },
          ]}><Input maxLength={40} /></Form.Item>
          <Form.Item name="label" label="字典标签" rules={[{ required: true, whitespace: true, message: '请输入字典标签' }]}><Input maxLength={60} /></Form.Item>
          <Form.Item name="sort" label="排序" rules={[{ required: true, message: '请输入排序' }]}><InputNumber min={0} max={9999} precision={0} /></Form.Item>
        </>}
      </Form>
    </Modal>
  </section>
}
