import React, { useState, useEffect } from 'react'
import { Table, Tag, Card, Row, Col, Statistic, Button, Space, Modal, Form, Input, Select, InputNumber, Descriptions, Divider, message, Spin } from 'antd'
import { PlusOutlined, EyeOutlined, DeleteOutlined, SearchOutlined, SyncOutlined, ReloadOutlined, CheckCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../services/api'

const statusColor = { Pending: 'orange', Processing: 'blue', Completed: 'green', Cancelled: 'red' }

const getOrderStatus = (items, dbStatus) => {
  if (dbStatus === 'Cancelled') {
    return 'Cancelled';
  }
  if (dbStatus === 'Approved' || dbStatus === 'Completed') {
    return 'Completed';
  }
  if (!items || items.length === 0) {
    return 'Pending';
  }
  const hasInProgress = items.some(i => i.isReordered);
  if (hasInProgress) {
    return 'Processing';
  }
  const allAssigned = items.every(i => i.isAssigned);
  if (allAssigned) {
    return 'Completed';
  }
  return 'Pending';
};

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [clients, setClients] = useState([])
  const [booksList, setBooksList] = useState([])
  const [bookPrices, setBookPrices] = useState({})
  const [inventoryMap, setInventoryMap] = useState({})
  const [reorderRecord, setReorderRecord] = useState(null)
  const [invoicesList, setInvoicesList] = useState([])
  
  const [viewRecord, setViewRecord] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [orderType, setOrderType] = useState('new')
  
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()
  const itemsValue = Form.useWatch('items', form) || []
  const editItemsValue = Form.useWatch('items', editForm) || []

  const loadOrders = async () => {
    try {
      setLoading(true)
      const data = await api.getOrders()
      const list = data.value || data || []
      setOrders(list.map(o => ({
        key: o.id,
        id: o.id,
        orderId: o.orderId,
        clientId: o.clientId,
        school: o.clientName,
        printingPressId: o.printingPressId,
        printingPressName: o.printingPressName,
        contact: o.clientContact,
        date: dayjs(o.date).format('YYYY-MM-DD'),
        books: o.totalBooks,
        amount: o.amount,
        status: o.status,
        items: (o.items || []).map(i => ({
          id: i.id,
          title: i.bookTitle,
          qty: i.quantity,
          mrp: i.mrp,
          pressCost: i.pressCost,
          isReordered: i.isReordered,
          isCompleted: i.isCompleted,
          isAssigned: i.isAssigned
        })),
        clientCost: (o.items || []).reduce((s, i) => s + (i.mrp || 0), 0),
        pressCost: (o.items || []).reduce((s, i) => s + (i.pressCost || 0), 0),
        clientTotal: (o.items || []).reduce((s, i) => s + (i.mrp || 0) * (i.quantity || 0), 0),
        pressTotal: (o.items || []).reduce((s, i) => s + (i.pressCost || 0) * (i.quantity || 0), 0),
        profit: (o.items || []).reduce((s, i) => s + (i.mrp || 0) * (i.quantity || 0), 0) - (o.items || []).reduce((s, i) => s + (i.pressCost || 0) * (i.quantity || 0), 0)
      })))
    } catch (err) {
      message.error('Failed to load orders: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadInventory = async () => {
    try {
      const res = await api.getInventory()
      const list = res.value || res || []
      const map = {}
      list.forEach(i => {
        map[i.bookTitle] = {
          id: i.id,
          title: i.bookTitle,
          stock: i.stockQty,
          maxStock: i.maxStock,
          status: i.status
        }
      })
      setInventoryMap(map)
    } catch (err) {
      console.error('Failed to load inventory', err)
    }
  }

  const handleReorder = async (orderId, itemId) => {
    try {
      await api.reorderOrderItem(orderId, itemId)
      message.success('Reprint order placed successfully')
      
      setViewRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map(item => item.id === itemId ? { ...item, isReordered: true, isCompleted: false } : item)
        }
      })

      loadOrders()
      loadInventory()
    } catch (err) {
      message.error('Failed to place reorder: ' + err.message)
    }
  }

  const handleAssignItem = async (orderId, itemId) => {
    try {
      await api.assignOrderItem(orderId, itemId)
      message.success('Stock assigned successfully')
      
      setViewRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map(item => item.id === itemId ? { ...item, isAssigned: true, isCompleted: true } : item)
        }
      })
      
      loadOrders()
      loadInventory()
    } catch (err) {
      message.error(err.message)
    }
  }

  const handleCancelOrder = async () => {
    try {
      const prevStatus = reorderRecord.stock <= 0 ? 'Out of Stock' : (reorderRecord.stock <= reorderRecord.maxStock * 0.2 ? 'Low Stock' : 'Available')
      await api.updateStock(reorderRecord.id, {
        stockQty: reorderRecord.stock,
        status: prevStatus
      })
      message.success('Reprint order cancelled')
      
      setViewRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map(item => item.title === reorderRecord.title ? { ...item, isReordered: false, isCompleted: false } : item)
        }
      })

      setReorderRecord(null)
      loadOrders()
      loadInventory()
    } catch (err) {
      message.error('Failed to cancel order: ' + err.message)
    }
  }

  const handleComplete = async () => {
    try {
      await api.completeReorder(reorderRecord.id)
      message.success('Stock replenished successfully')
      
      const wasStockZero = reorderRecord.stock === 0;

      setViewRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map(item => {
            if (item.title === reorderRecord.title) {
              return {
                ...item,
                isReordered: false,
                isCompleted: true,
                isAssigned: (wasStockZero || prev.school === 'My Orders') ? true : item.isAssigned
              }
            }
            return item;
          })
        }
      })

      setReorderRecord(null)
      loadOrders()
      loadInventory()
    } catch (err) {
      message.error('Failed to complete reorder: ' + err.message)
    }
  }

  useEffect(() => {
    loadOrders()
    loadInventory()

    // Load active clients
    api.getClients().then(res => {
      const list = res.value || res || []
      setClients(list.filter(c => c.status === 'Active'))
    }).catch(err => console.error('Failed to load clients', err))

    // Load active books
    api.getBooks().then(res => {
      const list = res.value || res || []
      setBooksList(list.filter(b => b.status === 'Active'))
      
      const prices = {}
      list.forEach(b => {
        prices[b.title] = b.mrp
      })
      setBookPrices(prices)
    }).catch(err => console.error('Failed to load books', err))

    // Load invoices
    api.getInvoices().then(res => {
      setInvoicesList(res.value || res || [])
    }).catch(err => console.error('Failed to load invoices', err))
  }, [])

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateOrderStatus(id, status)
      message.success('Order status updated')
      loadOrders()
    } catch (err) {
      message.error('Failed to update status: ' + err.message)
    }
  }

  const handleAdd = () => {
    form.validateFields().then(async (vals) => {
      try {
        const items = (vals.items || []).map(i => ({
          bookTitle: i.title,
          quantity: i.qty,
          mrp: i.mrp !== undefined ? i.mrp : (bookPrices[i.title] || 0),
          pressCost: i.pressCost || 0
        }))
        
        await api.createOrder({
          clientId: vals.clientId,
          printingPressId: vals.printingPressId,
          status: vals.status || 'Pending',
          items,
          orderType
        })
        
        message.success('Order created successfully')
        setAddOpen(false)
        form.resetFields()
        loadOrders()
      } catch (err) {
        message.error('Failed to create order: ' + err.message)
      }
    })
  }

  const handleGenerateInvoice = async () => {
    try {
      await api.createInvoice({
        orderId: viewRecord.orderId,
        clientId: viewRecord.clientId,
        dcNumber: `DC-${viewRecord.orderId.replace('ORD-', '')}`,
        dueDate: dayjs().add(15, 'days').toISOString(),
        amount: viewRecord.amount
      })
      message.success('Invoice generated successfully')
      const res = await api.getInvoices()
      setInvoicesList(res.value || res || [])
    } catch (err) {
      message.error('Failed to generate invoice: ' + err.message)
    }
  }

  const handleOpenView = (r) => {
    setViewRecord(r)
    setIsEditing(false)
    editForm.setFieldsValue({
      clientId: r.clientId,
      printingPressId: r.printingPressId,
      status: r.status,
      items: r.items.map(i => ({
        title: i.title,
        qty: i.qty,
        mrp: i.mrp
      }))
    })
    setModalOpen(true)
  }

  const handleSaveEdit = () => {
    editForm.validateFields().then(async (vals) => {
      try {
        const items = (vals.items || []).map(i => ({
          bookTitle: i.title,
          quantity: i.qty,
          mrp: i.mrp !== undefined ? i.mrp : (bookPrices[i.title] || 0),
          pressCost: i.pressCost || 0
        }))
        
        const res = await api.updateOrder(viewRecord.id, {
          clientId: vals.clientId,
          printingPressId: vals.printingPressId,
          status: vals.status,
          items
        })
        
        const updated = {
          key: res.id,
          id: res.id,
          orderId: res.orderId,
          clientId: res.clientId,
          school: res.clientName,
          printingPressId: res.printingPressId,
          printingPressName: res.printingPressName,
          contact: res.clientContact,
          date: dayjs(res.date).format('YYYY-MM-DD'),
          books: res.totalBooks,
          amount: res.amount,
          status: res.status,
          items: (res.items || []).map(i => ({
            id: i.id,
            title: i.bookTitle,
            qty: i.quantity,
            mrp: i.mrp,
            pressCost: i.pressCost,
            isReordered: i.isReordered,
            isCompleted: i.isCompleted,
            isAssigned: i.isAssigned
          })),
          clientCost: (res.items || []).reduce((s, i) => s + (i.mrp || 0), 0),
          pressCost: (res.items || []).reduce((s, i) => s + (i.pressCost || 0), 0),
          clientTotal: (res.items || []).reduce((s, i) => s + (i.mrp || 0) * (i.quantity || 0), 0),
          pressTotal: (res.items || []).reduce((s, i) => s + (i.pressCost || 0) * (i.quantity || 0), 0),
          profit: (res.items || []).reduce((s, i) => s + (i.mrp || 0) * (i.quantity || 0), 0) - (res.items || []).reduce((s, i) => s + (i.pressCost || 0) * (i.quantity || 0), 0)
        }
        
        message.success('Order updated successfully')
        setViewRecord(updated)
        setIsEditing(false)
        loadOrders()
        loadInventory()
      } catch (err) {
        message.error('Failed to update order: ' + err.message)
      }
    })
  }

  const handleReorderAll = async () => {
    try {
      const itemsToReorder = (viewRecord.items || [])
        .filter(item => !item.isReordered)
      
      if (itemsToReorder.length === 0) {
        message.info('All books in this order are already reordered.')
        return
      }

      for (const item of itemsToReorder) {
        await api.reorderOrderItem(viewRecord.id, item.id)
      }

      message.success('Placed reprint orders for all books successfully')
      
      setViewRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map(item => ({ ...item, isReordered: true, isCompleted: false }))
        }
      })

      loadOrders()
      loadInventory()
    } catch (err) {
      message.error('Failed to reorder all books: ' + err.message)
    }
  }

  const columns = [
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    ...(orderType === 'received' ? [
      {
        title: 'Client',
        dataIndex: 'school',
        key: 'school',
        render: t => <span style={{ fontWeight: 500 }}>{t}</span>
      },
      {
        title: 'Printing Press',
        dataIndex: 'printingPressName',
        key: 'printingPressName',
        render: t => <span style={{ fontWeight: 500, color: '#c41d7f' }}>{t || '-'}</span>
      }
    ] : [
      { 
        title: 'Client', 
        dataIndex: 'school', 
        key: 'school', 
        render: t => t === 'My Orders' ? (
          <Tag color="purple" style={{ fontWeight: 600, borderRadius: '4px', border: '1px solid #d3adf7', padding: '2px 10px', fontSize: '12px' }}>
            My Orders
          </Tag>
        ) : (
          <span style={{ fontWeight: 500 }}>{t}</span>
        )
      }
    ]),
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Books', dataIndex: 'books', key: 'books', align: 'center' },
    ...(orderType === 'received' ? [
      { title: 'Client Cost', dataIndex: 'clientCost', key: 'clientCost', render: v => `₹${(v || 0).toLocaleString()}` },
      { title: 'Press Cost', dataIndex: 'pressCost', key: 'pressCost', render: v => `₹${(v || 0).toLocaleString()}` },
      { title: 'Client Total', dataIndex: 'clientTotal', key: 'clientTotal', render: v => <span style={{ fontWeight: 600 }}>₹{(v || 0).toLocaleString()}</span> },
      { title: 'Press Total', dataIndex: 'pressTotal', key: 'pressTotal', render: v => <span style={{ fontWeight: 600, color: '#722ed1' }}>₹{(v || 0).toLocaleString()}</span> },
      { title: 'Profit', dataIndex: 'profit', key: 'profit', render: v => <span style={{ fontWeight: 600, color: (v || 0) >= 0 ? '#52c41a' : '#f5222d' }}>₹{(v || 0).toLocaleString()}</span> },
    ] : [
      { title: 'Amount', dataIndex: 'amount', key: 'amount', render: v => <span style={{ fontWeight: 600 }}>₹{v.toLocaleString()}</span> }
    ]),
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (s, r) => {
        const computed = getOrderStatus(r.items, s);
        return <Tag color={statusColor[computed]}>{computed}</Tag>;
      }
    },
    {
      title: 'Actions', key: 'actions', render: (_, r) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => handleOpenView(r)}>View</Button>
      )
    },
  ]

  const bookTitles = booksList.map(b => b.title)

  const filteredOrders = orders.filter(o => {
    const isReceived = o.orderId.startsWith('REC-');
    return orderType === 'received' ? isReceived : !isReceived;
  });

  return (
    <div>
      <div className="page-header">
        <h2>Orders</h2>
        <p>Track and manage book purchase orders and printing requests from schools.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Orders', value: filteredOrders.length, color: '#1890ff' },
          { title: 'Pending', value: filteredOrders.filter(o => o.status === 'Pending').length, color: '#faad14' },
          { title: 'Processing', value: filteredOrders.filter(o => o.status === 'Processing').length, color: '#1890ff' },
          { title: 'Approved', value: filteredOrders.filter(o => o.status === 'Approved').length, color: '#52c41a' },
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
          <Spin tip="Loading orders..." />
        </div>
      ) : (
        <Card className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <Input
              placeholder="Search by order ID, client or status..."
              prefix={<SearchOutlined />}
              allowClear
              style={{ width: 320 }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="custom-toggle-container">
              <Button 
                type={orderType === 'received' ? 'primary' : 'default'} 
                className={orderType === 'received' ? 'received-active-btn' : ''}
                onClick={() => {
                  if (orderType === 'received') {
                    setAddOpen(true);
                  } else {
                    setOrderType('received');
                  }
                }}
              >
                Out-Source
              </Button>
              <div 
                className={`custom-switch-track ${orderType}`}
                onClick={() => {
                  const nextType = orderType === 'new' ? 'received' : 'new';
                  setOrderType(nextType);
                }}
              >
                <div className="custom-switch-thumb" />
              </div>
              <Button 
                type={orderType === 'new' ? 'primary' : 'default'} 
                className={orderType === 'new' ? 'new-active-btn' : ''}
                icon={<PlusOutlined />} 
                onClick={() => {
                  if (orderType === 'new') {
                    setAddOpen(true);
                  } else {
                    setOrderType('new');
                  }
                }}
              >
                New Order
              </Button>
            </div>
          </div>
          <Table dataSource={filteredOrders.filter(o =>
            o.orderId.toLowerCase().includes(search.toLowerCase()) ||
            o.school.toLowerCase().includes(search.toLowerCase()) ||
            o.status.toLowerCase().includes(search.toLowerCase())
          ).sort((a, b) => b.id - a.id)} columns={columns} rowKey="key" size="middle" />
        </Card>
      )}

      <Modal
        title={isEditing ? 'Edit Order Details' : 'Order Details'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        width={720}
        footer={
          isEditing ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button type="primary" onClick={handleSaveEdit}>Save</Button>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Button type="primary" onClick={() => setIsEditing(true)}>Edit Order</Button>
              <Space>
                {viewRecord && !(viewRecord.items || []).some(item => item.isReordered || item.isCompleted) && (
                  <Button type="primary" ghost icon={<ReloadOutlined />} onClick={handleReorderAll}>
                    {viewRecord.orderId.startsWith('REC-') ? 'Order All' : 'Reorder All'}
                  </Button>
                )}
                {viewRecord && (viewRecord.items || []).some(item => item.isAssigned) && viewRecord.school !== 'My Orders' && (
                  <Button 
                    type="primary" 
                    style={{ background: '#52c41a', borderColor: '#52c41a' }}
                    disabled={invoicesList.some(inv => inv.orderId === viewRecord.orderId)}
                    onClick={handleGenerateInvoice}
                  >
                    {invoicesList.some(inv => inv.orderId === viewRecord.orderId) ? 'Invoice Generated' : 'Generate Invoice'}
                  </Button>
                )}
              </Space>
            </div>
          )
        }
      >
        {viewRecord && (
          !isEditing ? (
            <>
              <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
                <Descriptions.Item label="Order ID">{viewRecord.orderId}</Descriptions.Item>
                <Descriptions.Item label="Date">{viewRecord.date}</Descriptions.Item>
                {viewRecord.orderId.startsWith('REC-') ? (
                  <>
                    <Descriptions.Item label="Client">{viewRecord.school}</Descriptions.Item>
                    <Descriptions.Item label="Printing Press">{viewRecord.printingPressName || '-'}</Descriptions.Item>
                  </>
                ) : (
                  <Descriptions.Item label="Client" span={2}>{viewRecord.school}</Descriptions.Item>
                )}
                <Descriptions.Item label="Contact">{viewRecord.contact || '-'}</Descriptions.Item>
                <Descriptions.Item label="Total Books">{viewRecord.books}</Descriptions.Item>
                <Descriptions.Item label="Amount">₹{viewRecord.amount.toLocaleString()}</Descriptions.Item>
                <Descriptions.Item label="Status">
                   <Tag color={statusColor[getOrderStatus(viewRecord.items, viewRecord.status)]}>
                     {getOrderStatus(viewRecord.items, viewRecord.status)}
                   </Tag>
                 </Descriptions.Item>
              </Descriptions>
              <Table
                dataSource={(viewRecord.items || []).map((i, k) => ({ ...i, key: k }))}
                columns={[
                  { title: 'Book Title', dataIndex: 'title', key: 'title' },
                  { title: 'Qty', dataIndex: 'qty', key: 'qty', align: 'center' },
                  { 
                    title: viewRecord.orderId.startsWith('REC-') ? 'Client Cost' : 'MRP (₹)', 
                    dataIndex: 'mrp', 
                    key: 'mrp', 
                    align: 'right',
                    render: val => `₹${val.toLocaleString()}`
                  },
                  ...(viewRecord.orderId.startsWith('REC-') ? [
                    { 
                      title: 'Press Cost', 
                      dataIndex: 'pressCost', 
                      key: 'pressCost', 
                      align: 'right',
                      render: val => `₹${(val || 0).toLocaleString()}`
                    }
                  ] : []),
                  { 
                    title: viewRecord.orderId.startsWith('REC-') ? 'Client Total' : 'Total', 
                    key: 'total', 
                    align: 'right', 
                    render: (_, r) => `₹${(r.qty * r.mrp).toLocaleString()}` 
                  },
                  ...(viewRecord.orderId.startsWith('REC-') ? [
                    { 
                      title: 'Press Total', 
                      key: 'pressTotal', 
                      align: 'right', 
                      render: (_, r) => `₹${(r.qty * (r.pressCost || 0)).toLocaleString()}` 
                    },
                    { 
                      title: 'Profit', 
                      key: 'profit', 
                      align: 'right', 
                      render: (_, r) => {
                        const profit = (r.qty * r.mrp) - (r.qty * (r.pressCost || 0));
                        return <span style={{ color: profit >= 0 ? '#52c41a' : '#f5222d', fontWeight: 600 }}>₹{profit.toLocaleString()}</span>
                      }
                    }
                  ] : []),
                  {
                    title: 'Stock Qty', key: 'stockQty', align: 'center', render: (_, r) => {
                      const inv = inventoryMap[r.title] || Object.values(inventoryMap).find(i => i.title.toLowerCase() === r.title.toLowerCase())
                      const stock = inv ? inv.stock : 0
                      return (
                        <Space>
                          <span style={{ fontWeight: 600 }}>{stock}</span>
                          {r.isAssigned ? (
                            <Tag color="success">Assigned</Tag>
                          ) : (
                            <Button 
                              size="small" 
                              type="primary" 
                              disabled={stock < r.qty} 
                              onClick={() => handleAssignItem(viewRecord.id, r.id)}
                            >
                              Assign
                            </Button>
                          )}
                        </Space>
                      )
                    }
                  },
                  {
                    title: 'Action', key: 'action', align: 'center', render: (_, r) => {
                      const inv = inventoryMap[r.title] || Object.values(inventoryMap).find(i => i.title.toLowerCase() === r.title.toLowerCase())
                      
                      if (r.isAssigned) {
                        return <Tag color="green">Completed</Tag>
                      }
                      
                      if (r.isCompleted) {
                        return <Tag color="green">Printed</Tag>
                      }
                      
                      if (r.isReordered) {
                        return inv ? (
                          <Space direction="vertical" size={0} style={{ cursor: 'pointer' }} onClick={() => setReorderRecord(inv)}>
                            <Tag icon={<SyncOutlined spin />} color="blue">In Progress</Tag>
                            <span style={{ fontSize: 11, color: '#8c8c8c' }}>{inv.maxStock} units</span>
                          </Space>
                        ) : (
                          <Tag icon={<SyncOutlined spin />} color="blue">In Progress</Tag>
                        )
                      }
                      
                      return (
                        <Button 
                          size="small" 
                          type="primary" 
                          ghost 
                          icon={<ReloadOutlined />} 
                          onClick={() => handleReorder(viewRecord.id, r.id)}
                        >
                          {viewRecord.orderId.startsWith('REC-') ? 'Order' : 'Reorder'}
                        </Button>
                      )
                    }
                  }
                ]}
                pagination={false}
                size="small"
              />
            </>
          ) : (
            <Form form={editForm} layout="vertical" style={{ marginTop: 16 }}>
              {viewRecord?.orderId?.startsWith('REC-') ? (
                <>
                  <Form.Item name="clientId" label="Client" rules={[{ required: true }]}>
                    <Select
                      placeholder="Select client"
                      options={clients.filter(c => c.category !== 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  </Form.Item>
                  <Form.Item name="printingPressId" label="Printing Press" rules={[{ required: true }]}>
                    <Select
                      placeholder="Select printing press"
                      options={clients.filter(c => c.category === 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  </Form.Item>
                </>
              ) : (
                <Form.Item name="clientId" label="Client" rules={[{ required: true }]}>
                  <Select
                    placeholder="Select client school"
                    options={clients.filter(c => c.category !== 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>
              )}
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select options={['Pending', 'Processing', 'Completed', 'Cancelled'].map(v => ({ value: v }))} />
              </Form.Item>
              <Divider orientation="left" style={{ fontSize: 13 }}>Books</Divider>
              <Form.List name="items" rules={[{ validator: async (_, v) => {
                const currentStatus = editForm.getFieldValue('status');
                if (currentStatus === 'Cancelled') {
                  return Promise.resolve();
                }
                if (!v || !v.length) {
                  return Promise.reject('Add at least one book.');
                }
                return Promise.resolve();
              } }]}>
                {(fields, { add, remove }, { errors }) => (
                  <>
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
                      <thead>
                        <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                          <th style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 30 }}>#</th>
                          <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13 }}>Book Title</th>
                          <th style={{ padding: '8px 8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 70 }}>Qty</th>
                          <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13, width: 100 }}>{viewRecord?.orderId?.startsWith('REC-') ? 'Client Cost' : 'Cost/Book'}</th>
                          {viewRecord?.orderId?.startsWith('REC-') && <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13, width: 100 }}>Press Cost</th>}
                          <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 110 }}>{viewRecord?.orderId?.startsWith('REC-') ? 'Client Total' : 'Total'}</th>
                          {viewRecord?.orderId?.startsWith('REC-') && <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 110 }}>Press Total</th>}
                          {viewRecord?.orderId?.startsWith('REC-') && <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 100 }}>Profit</th>}
                          <th style={{ padding: '8px 4px', textAlign: 'center', width: 40 }} />
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map(({ key, name }) => {
                          const row = editItemsValue[name] || {}
                          const mrp = row.mrp !== undefined ? row.mrp : (bookPrices[row.title] || 0)
                          const pressCost = row.pressCost !== undefined ? row.pressCost : 0
                          const clientTotal = mrp * (row.qty || 0)
                          const pressTotal = pressCost * (row.qty || 0)
                          const profit = clientTotal - pressTotal
                          const isRec = viewRecord?.orderId?.startsWith('REC-')
                          return (
                            <tr key={key} style={{ borderBottom: '1px solid #f0f0f0' }}>
                              <td style={{ padding: '8px 4px', textAlign: 'center', color: '#8c8c8c', fontSize: 13 }}>{name + 1}</td>
                              <td style={{ padding: '8px 8px' }}>
                                <Form.Item name={[name, 'title']} rules={[{ required: true, message: 'Select book' }]} style={{ marginBottom: 0 }}>
                                  <Select 
                                    placeholder="Book title" 
                                    options={bookTitles.map(v => ({ value: v }))} 
                                    showSearch 
                                    style={{ width: '100%' }} 
                                    onChange={(val) => {
                                      editForm.setFieldValue(['items', name, 'mrp'], bookPrices[val] || 0);
                                    }}
                                  />
                                </Form.Item>
                              </td>
                              <td style={{ padding: '8px 8px' }}>
                                <Form.Item name={[name, 'qty']} rules={[{ required: true, message: 'Qty' }]} style={{ marginBottom: 0 }}>
                                  <InputNumber min={1} style={{ width: '100%' }} />
                                </Form.Item>
                              </td>
                              <td style={{ padding: '8px 8px' }}>
                                <Form.Item name={[name, 'mrp']} rules={[{ required: true, message: 'MRP' }]} style={{ marginBottom: 0 }}>
                                  <InputNumber min={0} precision={2} style={{ width: '100%' }} formatter={value => `₹ ${value}`} parser={value => value.replace(/₹\s?|(,*)/g, '')} />
                                </Form.Item>
                              </td>
                              {isRec && (
                                <td style={{ padding: '8px 8px' }}>
                                  <Form.Item name={[name, 'pressCost']} rules={[{ required: true, message: 'Press Cost' }]} style={{ marginBottom: 0 }} initialValue={0}>
                                    <InputNumber min={0} precision={2} style={{ width: '100%' }} formatter={value => `₹ ${value}`} parser={value => value.replace(/₹\s?|(,*)/g, '')} />
                                  </Form.Item>
                                </td>
                              )}
                              <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1890ff', fontWeight: 600, fontSize: 14 }}>
                                {clientTotal > 0 ? `₹${clientTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                              </td>
                              {isRec && (
                                <td style={{ padding: '8px 8px', textAlign: 'right', color: '#722ed1', fontWeight: 600, fontSize: 14 }}>
                                  {pressTotal > 0 ? `₹${pressTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹0.00'}
                                </td>
                              )}
                              {isRec && (
                                <td style={{ padding: '8px 8px', textAlign: 'right', color: profit >= 0 ? '#52c41a' : '#f5222d', fontWeight: 600, fontSize: 14 }}>
                                  ₹{profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                              )}
                              <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                                <Button danger size="small" icon={<DeleteOutlined />} onClick={() => remove(name)} />
                              </td>
                            </tr>
                          )
                        })}
                        {editItemsValue.length > 0 && (
                          viewRecord?.orderId?.startsWith('REC-') ? (
                            <tr style={{ background: '#fafafa', borderTop: '2px solid #f0f0f0' }}>
                              <td colSpan={3} style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>Grand Total</td>
                              <td />
                              <td />
                              <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#1890ff', fontSize: 14 }}>
                                ₹{editItemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#722ed1', fontSize: 14 }}>
                                ₹{editItemsValue.reduce((s, r) => s + (r?.pressCost || 0) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#52c41a', fontSize: 14 }}>
                                ₹{(
                                  editItemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0) -
                                  editItemsValue.reduce((s, r) => s + (r?.pressCost || 0) * (r?.qty || 0), 0)
                                ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td />
                            </tr>
                          ) : (
                            <tr style={{ background: '#fafafa', borderTop: '2px solid #f0f0f0' }}>
                              <td colSpan={4} style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>Grand Total</td>
                              <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#1890ff', fontSize: 15 }}>
                                ₹{editItemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td />
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                    <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>Add Book</Button>
                    <div style={{ marginTop: 12 }}>
                      <Button 
                        danger 
                        type="primary" 
                        onClick={() => {
                          editForm.setFieldsValue({
                            status: 'Cancelled',
                            items: []
                          });
                        }}
                      >
                        Cancel Order
                      </Button>
                    </div>
                    <Form.ErrorList errors={errors} />
                  </>
                )}
              </Form.List>
            </Form>
          )
        )}
      </Modal>

      <Modal title={orderType === 'received' ? 'Out-Source Order' : 'New Order'} open={addOpen} onOk={handleAdd} onCancel={() => { setAddOpen(false); form.resetFields() }} okText="Create" width={720}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          {orderType === 'received' ? (
            <>
              <Form.Item name="clientId" label="Client" rules={[{ required: true }]}>
                <Select
                  placeholder="Select client"
                  options={clients.filter(c => c.category !== 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
              <Form.Item name="printingPressId" label="Printing Press" rules={[{ required: true }]}>
                <Select
                  placeholder="Select printing press"
                  options={clients.filter(c => c.category === 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            </>
          ) : (
            <Form.Item name="clientId" label="Client" rules={[{ required: true }]}>
              <Select
                placeholder="Select client school"
                options={clients.filter(c => c.category !== 'Printing Press').map(c => ({ value: c.id, label: c.name }))}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          )}
          <Form.Item name="status" label="Status" initialValue="Pending">
            <Select options={['Pending', 'Processing', 'Completed'].map(v => ({ value: v }))} />
          </Form.Item>
          <Divider orientation="left" style={{ fontSize: 13 }}>Books</Divider>
          <Form.List name="items" rules={[{ validator: async (_, v) => (!v || !v.length) && Promise.reject('Add at least one book.') }]}>
            {(fields, { add, remove }, { errors }) => (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
                  <thead>
                    <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                      <th style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 30 }}>#</th>
                      <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13 }}>Book Title</th>
                      <th style={{ padding: '8px 8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 70 }}>Qty</th>
                      <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13, width: 100 }}>{orderType === 'received' ? 'Client Cost' : 'Cost/Book'}</th>
                      {orderType === 'received' && <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 600, fontSize: 13, width: 100 }}>Press Cost</th>}
                      <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 110 }}>{orderType === 'received' ? 'Client Total' : 'Total'}</th>
                      {orderType === 'received' && <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 110 }}>Press Total</th>}
                      {orderType === 'received' && <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, fontSize: 13, width: 100 }}>Profit</th>}
                      <th style={{ padding: '8px 4px', textAlign: 'center', width: 40 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map(({ key, name }) => {
                      const row = itemsValue[name] || {}
                      const mrp = row.mrp !== undefined ? row.mrp : (bookPrices[row.title] || 0)
                      const pressCost = row.pressCost !== undefined ? row.pressCost : 0
                      const clientTotal = mrp * (row.qty || 0)
                      const pressTotal = pressCost * (row.qty || 0)
                      const profit = clientTotal - pressTotal
                      return (
                        <tr key={key} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '8px 4px', textAlign: 'center', color: '#8c8c8c', fontSize: 13 }}>{name + 1}</td>
                          <td style={{ padding: '8px 8px' }}>
                            <Form.Item name={[name, 'title']} rules={[{ required: true, message: 'Select book' }]} style={{ marginBottom: 0 }}>
                              <Select 
                                placeholder="Book title" 
                                options={bookTitles.map(v => ({ value: v }))} 
                                showSearch 
                                style={{ width: '100%' }} 
                                onChange={(val) => {
                                  form.setFieldValue(['items', name, 'mrp'], bookPrices[val] || 0);
                                }}
                              />
                            </Form.Item>
                          </td>
                          <td style={{ padding: '8px 8px' }}>
                            <Form.Item name={[name, 'qty']} rules={[{ required: true, message: 'Qty' }]} style={{ marginBottom: 0 }}>
                              <InputNumber min={1} style={{ width: '100%' }} />
                            </Form.Item>
                          </td>
                          <td style={{ padding: '8px 8px' }}>
                            <Form.Item name={[name, 'mrp']} rules={[{ required: true, message: 'MRP' }]} style={{ marginBottom: 0 }}>
                              <InputNumber min={0} precision={2} style={{ width: '100%' }} formatter={value => `₹ ${value}`} parser={value => value.replace(/₹\s?|(,*)/g, '')} />
                            </Form.Item>
                          </td>
                          {orderType === 'received' && (
                            <td style={{ padding: '8px 8px' }}>
                              <Form.Item name={[name, 'pressCost']} rules={[{ required: true, message: 'Press Cost' }]} style={{ marginBottom: 0 }} initialValue={0}>
                                <InputNumber min={0} precision={2} style={{ width: '100%' }} formatter={value => `₹ ${value}`} parser={value => value.replace(/₹\s?|(,*)/g, '')} />
                              </Form.Item>
                            </td>
                          )}
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1890ff', fontWeight: 600, fontSize: 14 }}>
                            {clientTotal > 0 ? `₹${clientTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                          </td>
                          {orderType === 'received' && (
                            <td style={{ padding: '8px 8px', textAlign: 'right', color: '#722ed1', fontWeight: 600, fontSize: 14 }}>
                              {pressTotal > 0 ? `₹${pressTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹0.00'}
                            </td>
                          )}
                          {orderType === 'received' && (
                            <td style={{ padding: '8px 8px', textAlign: 'right', color: profit >= 0 ? '#52c41a' : '#f5222d', fontWeight: 600, fontSize: 14 }}>
                              ₹{profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          )}
                          <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                            <Button danger size="small" icon={<DeleteOutlined />} onClick={() => remove(name)} />
                          </td>
                        </tr>
                      )
                    })}
                    {itemsValue.length > 0 && (
                      orderType === 'received' ? (
                        <tr style={{ background: '#fafafa', borderTop: '2px solid #f0f0f0' }}>
                          <td colSpan={3} style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>Grand Total</td>
                          <td />
                          <td />
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#1890ff', fontSize: 14 }}>
                            ₹{itemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#722ed1', fontSize: 14 }}>
                            ₹{itemsValue.reduce((s, r) => s + (r?.pressCost || 0) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#52c41a', fontSize: 14 }}>
                            ₹{(
                              itemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0) -
                              itemsValue.reduce((s, r) => s + (r?.pressCost || 0) * (r?.qty || 0), 0)
                            ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td />
                        </tr>
                      ) : (
                        <tr style={{ background: '#fafafa', borderTop: '2px solid #f0f0f0' }}>
                          <td colSpan={4} style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>Grand Total</td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#1890ff', fontSize: 15 }}>
                            ₹{itemsValue.reduce((s, r) => s + (r?.mrp !== undefined ? r.mrp : (bookPrices[r?.title] || 0)) * (r?.qty || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td />
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
                <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>Add Book</Button>
                <Form.ErrorList errors={errors} />
              </>
            )}
          </Form.List>
        </Form>
      </Modal>

      <Modal
        title="Update Reorder Status"
        open={!!reorderRecord}
        onCancel={() => setReorderRecord(null)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button key="cancel" danger onClick={handleCancelOrder}>Cancel Order</Button>
            <Button key="complete" type="primary" icon={<CheckCircleOutlined />} onClick={handleComplete}>Printed</Button>
          </div>
        }
      >
        {reorderRecord && (
          <Space direction="vertical" style={{ width: '100%' }}>
            <p><strong>{reorderRecord.title}</strong></p>
            <p>Reordered Qty: <strong>{reorderRecord.maxStock} units</strong></p>
            <p style={{ color: '#8c8c8c' }}>Click <strong>Printed</strong> to mark stock as restocked and update status to <Tag color="green">Available</Tag></p>
          </Space>
        )}
      </Modal>
    </div>
  )
}
