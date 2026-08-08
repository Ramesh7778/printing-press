import React, { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Modal, Form, Input, Select, Card, Row, Col, Statistic, Tabs, Avatar, Descriptions, message, Spin } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, BankOutlined, PhoneOutlined, MailOutlined, UserOutlined, ShoppingCartOutlined, CarOutlined, FileTextOutlined, RollbackOutlined, DollarOutlined, CreditCardOutlined, WarningOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../services/api'

const categoryColors = {
  School: 'blue', College: 'purple', Hospital: 'red', Veterinary: 'green',
  Showroom: 'orange', University: 'geekblue', Pharmacy: 'cyan',
}

const orderStatusColor = { Pending: 'orange', Processing: 'blue', Completed: 'green', Cancelled: 'red' }
const deliveryStatusColor = { Pending: 'default', Dispatched: 'blue', 'In Transit': 'orange', Delivered: 'green', Returned: 'red' }
const invoiceStatusColor = { Paid: 'green', Partial: 'blue', Unpaid: 'orange', Overdue: 'red' }
const reasonColors = { Damage: 'red', 'Wrong Delivery': 'orange', Surplus: 'blue', Other: 'default' }

function ClientHistoryModal({ client, open, onClose }) {
  const [orders, setOrders] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [invoices, setInvoices] = useState([])
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && client) {
      const load = async () => {
        try {
          setLoading(true)
          const cid = Number(client.id)
          const [o, d, i, r] = await Promise.all([
            api.getOrders(),
            api.getDeliveries(),
            api.getInvoices(),
            api.getReturns()
          ])
          setOrders((o.value || o || []).filter(x => x.clientId === cid))
          setDeliveries((d.value || d || []).filter(x => x.clientId === cid))
          setInvoices((i.value || i || []).filter(x => x.clientId === cid))
          setReturns((r.value || r || []).filter(x => x.clientId === cid))
        } catch (err) {
          message.error('Failed to load client history: ' + err.message)
        } finally {
          setLoading(false)
        }
      }
      load()
    }
  }, [open, client])

  const totalBooksOrdered = orders.reduce((s, o) => s + o.totalBooks, 0)
  const totalInvoiced = invoices.reduce((s, i) => s + i.amount, 0)
  const totalCollected = invoices.reduce((s, i) => s + i.paid, 0)
  const totalOutstanding = invoices.reduce((s, i) => s + i.balance, 0)
  const returnedQty = returns.reduce((s, r) => s + r.quantity, 0)

  const orderColumns = [
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'Date', dataIndex: 'date', key: 'date', render: d => dayjs(d).format('DD-MM-YYYY') },
    { title: 'Books', dataIndex: 'totalBooks', key: 'totalBooks', align: 'center' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right', render: v => `₹${v.toLocaleString()}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={orderStatusColor[s] || 'default'}>{s}</Tag> },
  ]

  const deliveryColumns = [
    { title: 'Delivery ID', dataIndex: 'deliveryId', key: 'deliveryId', render: t => <Tag color="purple">{t}</Tag> },
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'DC Number', dataIndex: 'dcNumber', key: 'dcNumber', render: t => t ? <Tag>{t}</Tag> : '-' },
    { title: 'Dispatch Date', dataIndex: 'dispatchDate', key: 'dispatchDate', render: d => d ? dayjs(d).format('DD-MM-YYYY') : '-' },
    { title: 'Books', dataIndex: 'books', key: 'books', align: 'center' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right', render: v => `₹${v.toLocaleString()}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={deliveryStatusColor[s] || 'default'}>{s}</Tag> },
  ]

  const invoiceColumns = [
    { title: 'Invoice ID', dataIndex: 'invoiceId', key: 'invoiceId', render: t => <Tag color="purple">{t}</Tag> },
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'Date', dataIndex: 'date', key: 'date', render: d => dayjs(d).format('DD-MM-YYYY') },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate', render: d => dayjs(d).format('DD-MM-YYYY') },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right', render: v => `₹${v.toLocaleString()}` },
    { title: 'Paid', dataIndex: 'paid', key: 'paid', align: 'right', render: v => <span style={{ color: '#52c41a', fontWeight: 600 }}>₹{v.toLocaleString()}</span> },
    { title: 'Balance', dataIndex: 'balance', key: 'balance', align: 'right', render: v => <span style={{ color: v > 0 ? '#f5222d' : '#52c41a', fontWeight: 600 }}>₹{v.toLocaleString()}</span> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={invoiceStatusColor[s] || 'default'}>{s}</Tag> },
  ]

  const returnColumns = [
    { title: 'Book Title', dataIndex: 'bookTitle', key: 'bookTitle', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: o => o ? <Tag color="blue">{o}</Tag> : '-' },
    { title: 'Qty', dataIndex: 'quantity', key: 'quantity', align: 'center' },
    { title: 'Refund Amount', dataIndex: 'refundAmount', key: 'refundAmount', align: 'right', render: v => <span style={{ color: '#f5222d', fontWeight: 600 }}>-₹{v.toLocaleString()}</span> },
    { title: 'Reason', dataIndex: 'reason', key: 'reason', render: r => <Tag color={reasonColors[r] || 'default'}>{r}</Tag> },
    { title: 'Date', dataIndex: 'date', key: 'date', render: d => dayjs(d).format('DD-MM-YYYY HH:mm') },
  ]

  return (
    <Modal
      title={client ? `Client History - ${client.name}` : 'Client History'}
      open={open}
      onCancel={onClose}
      width={1100}
      footer={<Button onClick={onClose}>Close</Button>}
    >
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading client history..." />
        </div>
      ) : (
        <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: 8 }}>
          {client && (
            <Descriptions size="small" column={{ xs: 1, sm: 2, lg: 4 }} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Client">
                <Space>
                  <Avatar style={{ background: '#1890ff' }} icon={<BankOutlined />} size={24} />
                  <strong>{client.name}</strong>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Code">{client.code || '-'}</Descriptions.Item>
              <Descriptions.Item label="Category"><Tag color="blue">{client.category || '-'}</Tag></Descriptions.Item>
              <Descriptions.Item label="City">{client.city || '-'}</Descriptions.Item>
              <Descriptions.Item label="Phone">{client.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email">{client.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="Status"><Tag color={client.status === 'Active' ? 'green' : 'red'}>{client.status}</Tag></Descriptions.Item>
            </Descriptions>
          )}

          <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
            {[
              { title: 'Orders', value: orders.length, prefix: <ShoppingCartOutlined />, color: '#1890ff' },
              { title: 'Books Ordered', value: totalBooksOrdered, prefix: <ShoppingCartOutlined />, color: '#722ed1' },
              { title: 'Invoiced', value: `₹${totalInvoiced.toLocaleString()}`, prefix: <DollarOutlined />, color: '#1890ff' },
              { title: 'Collected', value: `₹${totalCollected.toLocaleString()}`, prefix: <CreditCardOutlined />, color: '#52c41a' },
              { title: 'Outstanding', value: `₹${totalOutstanding.toLocaleString()}`, prefix: <WarningOutlined />, color: '#f5222d' },
              { title: 'Deliveries', value: deliveries.length, prefix: <CarOutlined />, color: '#fa8c16' },
              { title: 'Books Returned', value: returnedQty, prefix: <RollbackOutlined />, color: '#f5222d' },
              { title: 'Return Refunds', value: `₹${returns.reduce((s, r) => s + r.refundAmount, 0).toLocaleString()}`, prefix: <FileTextOutlined />, color: '#eb2f96' },
            ].map((s, i) => (
              <Col xs={12} sm={12} lg={6} key={i}>
                <Card className="stat-card">
                  <Statistic
                    title={<span style={{ color: '#8c8c8c', fontSize: 12 }}>{s.title}</span>}
                    value={s.value}
                    prefix={<span style={{ color: s.color }}>{s.prefix}</span>}
                    styles={{ content: { fontSize: 18, fontWeight: 700 } }}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          <Tabs defaultActiveKey="orders" size="small" items={[
            { key: 'orders', label: `Orders (${orders.length})`, children: <Table dataSource={orders.map(o => ({ ...o, key: o.id }))} columns={orderColumns} size="small" pagination={{ pageSize: 6 }} /> },
            { key: 'deliveries', label: `Deliveries (${deliveries.length})`, children: <Table dataSource={deliveries.map(d => ({ ...d, key: d.id }))} columns={deliveryColumns} size="small" pagination={{ pageSize: 6 }} /> },
            { key: 'invoices', label: `Invoices (${invoices.length})`, children: <Table dataSource={invoices.map(i => ({ ...i, key: i.id }))} columns={invoiceColumns} size="small" pagination={{ pageSize: 6 }} /> },
            { key: 'returns', label: `Returns (${returns.length})`, children: <Table dataSource={returns.map(r => ({ ...r, key: r.id }))} columns={returnColumns} size="small" pagination={{ pageSize: 6 }} /> },
          ]} />
        </div>
      )}
    </Modal>
  )
}

export default function Clients() {
  const [clients, setClients] = useState([])
  const [contacts, setContacts] = useState([])
  const [categories, setCategories] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [historyClient, setHistoryClient] = useState(null)
  const [editRecord, setEditRecord] = useState(null)
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [form] = Form.useForm()

  const loadClients = async () => {
    try {
      setLoading(true)
      const data = await api.getClients()
      const list = data.value || data || []
      const formatted = list.map(c => ({
        key: c.id,
        id: c.id,
        name: c.name,
        code: c.code,
        city: c.city,
        category: c.category,
        contact: c.contactPerson,
        phone: c.phone,
        email: c.email,
        status: c.status
      }))
      setClients(formatted)

      // Derive contact directory from active client contacts
      const derivedContacts = formatted
        .filter(c => c.contact || c.email || c.phone)
        .map(c => ({
          key: c.id,
          client: c.name,
          name: c.contact || 'Main Contact',
          role: 'Contact Person',
          phone: c.phone || '-',
          email: c.email || '-'
        }))
      setContacts(derivedContacts)
      
      // Fetch categories from DB
      const catData = await api.getCategories()
      const catsList = catData.value || catData || []
      setCategories(catsList)

    } catch (err) {
      message.error('Failed to load clients data: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const openAdd = () => { setEditRecord(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (r) => { setEditRecord(r); form.setFieldsValue(r); setModalOpen(true) }
  
  const handleDelete = async (id) => {
    try {
      await api.deleteClient(id)
      message.success('Client deleted successfully')
      loadClients()
    } catch (err) {
      message.error('Failed to delete client: ' + err.message)
    }
  }

  const handleSave = () => {
    form.validateFields().then(async (vals) => {
      try {
        const payload = {
          name: vals.name,
          code: vals.code,
          category: vals.category,
          contactPerson: vals.contact || '',
          phone: vals.phone || '',
          email: vals.email || '',
          city: vals.city || '',
          address: vals.address || vals.city || '',
          status: vals.status || 'Active'
        }

        if (editRecord) {
          await api.updateClient(editRecord.id, payload)
          message.success('Client updated successfully')
        } else {
          await api.createClient(payload)
          message.success('Client added successfully')
        }
        setModalOpen(false)
        loadClients()
      } catch (err) {
        message.error('Failed to save client: ' + err.message)
      }
    })
  }

  const handleAddCategory = async () => {
    const trimmed = newCategory.trim()
    if (trimmed && !categories.some(c => c.name === trimmed)) {
      try {
        await api.createCategory({ name: trimmed })
        message.success('Category added successfully')
        loadClients()
      } catch (err) {
        message.error('Failed to add category: ' + err.message)
      }
    }
    setNewCategory('')
    setCatModalOpen(false)
  }

  const handleDeleteCategory = async (cat) => {
    try {
      await api.deleteCategory(cat.id)
      message.success('Category deleted successfully')
      loadClients()
    } catch (err) {
      message.error('Failed to delete category: ' + err.message)
    }
  }

  const columns = [
    {
      title: 'Client Name', dataIndex: 'name', key: 'name',
      render: (t, r) => (
        <Space>
          <Avatar style={{ background: '#1890ff' }} icon={<BankOutlined />} size={28} />
          <a onClick={() => setHistoryClient(r)} style={{ fontWeight: 500, color: '#1890ff', cursor: 'pointer' }}>{t}</a>
        </Space>
      )
    },
    { title: 'Code', dataIndex: 'code', key: 'code' },
    { title: 'City', dataIndex: 'city', key: 'city' },
    {
      title: 'Category', dataIndex: 'category', key: 'category',
      render: c => <Tag color={categoryColors[c] || 'default'}>{c}</Tag>
    },
    { title: 'Contact', dataIndex: 'contact', key: 'contact' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={s === 'Active' ? 'green' : 'red'}>{s}</Tag> },
    {
      title: 'Actions', key: 'actions', render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} />
        </Space>
      )
    },
  ]

  const contactColumns = [
    { title: 'Client', dataIndex: 'client', key: 'client' },
    { title: 'Name', dataIndex: 'name', key: 'name', render: t => <Space><UserOutlined />{t}</Space> },
    { title: 'Role', dataIndex: 'role', key: 'role', render: r => <Tag color="purple">{r}</Tag> },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: t => <Space><PhoneOutlined />{t}</Space> },
    { title: 'Email', dataIndex: 'email', key: 'email', render: t => <Space><MailOutlined />{t}</Space> },
  ]

  const categoryTabItems = [
    { key: 'All', label: 'All', children: <Table dataSource={clients} columns={columns} rowKey="key" size="middle" /> },
    ...categories.map(cat => ({
      key: cat.name,
      label: <Tag color={categoryColors[cat.name] || 'default'} style={{ margin: 0 }}>{cat.name}</Tag>,
      children: <Table dataSource={clients.filter(c => c.category === cat.name)} columns={columns} rowKey="key" size="middle" />
    }))
  ]

  return (
    <div>
      <div className="page-header">
        <h2>Clients</h2>
        <p>Manage all your clients — Schools, Colleges, Hospitals, Veterinary, Showrooms and more.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Clients', value: clients.length, color: '#1890ff' },
          { title: 'Active Clients', value: clients.filter(s => s.status === 'Active').length, color: '#52c41a' },
          { title: 'Categories', value: categories.length, color: '#722ed1' },
          { title: 'Inactive Clients', value: clients.filter(s => s.status === 'Inactive').length, color: '#f5222d' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} styles={{ content: { color: s.color, fontWeight: 700 } }} />
            </Card>
          </Col>
        ))}
      </Row>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading clients..." />
        </div>
      ) : (
        <Card className="stat-card">
          <Tabs defaultActiveKey="1" items={[
            {
              key: '1', label: 'Clients List', children: (
                <>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12 }}>
                    <Button icon={<PlusOutlined />} onClick={() => setCatModalOpen(true)}>Manage Categories</Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Client</Button>
                  </div>
                  <Tabs items={categoryTabItems} size="small" />
                </>
              )
            },
            { key: '2', label: 'Contact Directory', children: <Table dataSource={contacts} columns={contactColumns} rowKey="key" size="middle" /> },
          ]} />
        </Card>
      )}

      {/* Add / Edit Client Modal */}
      <Modal
        title={editRecord ? 'Edit Client' : 'Add New Client'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Save"
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="name" label="Client Name" rules={[{ required: true }]}><Input /></Form.Item></Col>
            {editRecord && (
              <Col span={12}>
                <Form.Item name="code" label="Client Code">
                  <Input disabled />
                </Form.Item>
              </Col>
            )}
            <Col span={12}><Form.Item name="city" label="City" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}>
              <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                <Select options={categories.map(c => ({ value: c.name, label: c.name }))} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="contact" label="Contact Person"><Input /></Form.Item></Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="Phone"
                normalize={(value) => value ? value.replace(/\D/g, '').slice(0, 10) : ''}
                rules={[
                  {
                    pattern: /^[6-9]\d{9}$/,
                    message: 'Please enter a valid 10-digit Indian mobile number.'
                  }
                ]}
              >
                <Input placeholder="e.g. 9876543210" maxLength={10} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="email" label="Email"><Input /></Form.Item></Col>
            <Col span={12}>
              <Form.Item name="status" label="Status" initialValue="Active">
                <Select options={[{ value: 'Active' }, { value: 'Inactive' }]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Manage Categories Modal */}
      <Modal
        title="Manage Categories"
        open={catModalOpen}
        onCancel={() => setCatModalOpen(false)}
        footer={null}
        width={400}
      >
        <div style={{ marginBottom: 12 }}>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="New category name"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              onPressEnter={handleAddCategory}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCategory}>Add</Button>
          </Space.Compact>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {categories.map(cat => (
            <Tag
              key={cat.id}
              color={categoryColors[cat.name] || 'default'}
              closable
              onClose={(e) => { e.preventDefault(); handleDeleteCategory(cat); }}
              style={{ fontSize: 13, padding: '4px 10px' }}
            >
              {cat.name}
            </Tag>
          ))}
        </div>
      </Modal>

      {/* Client History Modal */}
      <ClientHistoryModal client={historyClient} open={!!historyClient} onClose={() => setHistoryClient(null)} />
    </div>
  )
}
