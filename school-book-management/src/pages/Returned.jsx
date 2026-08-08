import React, { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Modal, Form, InputNumber, Select, Card, Row, Col, Statistic, message, Spin, Input, Descriptions } from 'antd'
import { PlusOutlined, RollbackOutlined, InboxOutlined, DollarOutlined, WarningOutlined, EyeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../services/api'

const reasonColors = {
  Damage: 'red',
  'Wrong Delivery': 'orange',
  Surplus: 'blue',
  Other: 'default'
}

const groupReturns = (rawReturns) => {
  const groups = []
  rawReturns.forEach(r => {
    const match = groups.find(g => 
      g.clientId === r.clientId &&
      g.orderId === r.orderId &&
      g.dcNumber === r.dcNumber &&
      Math.abs(dayjs(g.date).diff(dayjs(r.date), 'second')) < 10
    )

    if (match) {
      match.items.push(r)
      match.totalQuantity += r.quantity
      match.totalRefund += r.refundAmount
      if (!match.reasons.includes(r.reason)) {
        match.reasons.push(r.reason)
      }
    } else {
      groups.push({
        id: r.id,
        clientId: r.clientId,
        clientName: r.clientName,
        orderId: r.orderId,
        dcNumber: r.dcNumber,
        date: r.date,
        totalQuantity: r.quantity,
        totalRefund: r.refundAmount,
        reasons: [r.reason],
        items: [r]
      })
    }
  })
  return groups
}

export default function Returned() {
  const [returns, setReturns] = useState([])
  const [clients, setClients] = useState([])
  const [books, setBooks] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [returnItems, setReturnItems] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [viewRecord, setViewRecord] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [form] = Form.useForm()

  const loadData = async () => {
    try {
      setLoading(true)
      const returnData = await api.getReturns()
      const returnList = returnData.value || returnData || []
      const sortedList = [...returnList].sort((a, b) => b.id - a.id)
      setReturns(sortedList)

      const clientData = await api.getClients()
      const clientList = clientData.value || clientData || []
      setClients(clientList.filter(c => c.status === 'Active'))

      const bookData = await api.getBooks()
      const bookList = bookData.value || bookData || []
      setBooks(bookList.filter(b => b.status === 'Active'))

      const orderData = await api.getOrders()
      const orderList = orderData.value || orderData || []
      setOrders(orderList)
    } catch (err) {
      message.error('Failed to load data: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const openAdd = () => {
    setSelectedOrder(null)
    setReturnItems([])
    form.resetFields()
    setModalOpen(true)
  }

  const handleOrderChange = (e) => {
    const orderId = e.target.value.trim()
    const order = orders.find(o => o.orderId.toLowerCase() === orderId.toLowerCase())
    if (order) {
      setSelectedOrder(order)
      
      const itemsWithReturns = (order.items || []).map(i => {
        const bookTitle = i.title || i.bookTitle
        const bookObj = books.find(b => b.title.toLowerCase() === bookTitle.toLowerCase())
        
        // Sum returns for this order and book
        const alreadyReturned = returns
          .filter(r => 
            r.orderId && 
            r.orderId.toLowerCase() === order.orderId.toLowerCase() && 
            bookObj && 
            r.bookId === bookObj.id
          )
          .reduce((sum, r) => sum + r.quantity, 0)

        const qtyOrdered = i.qty || i.quantity
        const balance = Math.max(0, qtyOrdered - alreadyReturned)

        return {
          title: bookTitle,
          qtyOrdered: qtyOrdered,
          qtyAlreadyReturned: alreadyReturned,
          qtyReturned: 0,
          reason: 'Damage',
          balance: balance
        }
      })

      setReturnItems(itemsWithReturns)
    } else {
      setSelectedOrder(null)
      setReturnItems([])
    }
  }

  const handleItemQtyChange = (index, value) => {
    setReturnItems(prev => prev.map((item, idx) => 
      idx === index ? { ...item, qtyReturned: value || 0 } : item
    ))
  }

  const handleItemReasonChange = (index, value) => {
    setReturnItems(prev => prev.map((item, idx) => 
      idx === index ? { ...item, reason: value } : item
    ))
  }

  const handleSave = () => {
    form.validateFields().then(async (vals) => {
      const activeReturns = returnItems.filter(item => item.qtyReturned > 0)
      if (activeReturns.length === 0) {
        message.warning('Please enter returned quantity for at least one book.')
        return
      }

      // Check balance limits
      const overLimitItem = activeReturns.find(item => item.qtyReturned > item.balance)
      if (overLimitItem) {
        message.error(`Quantity returned for "${overLimitItem.title}" cannot exceed the remaining balance of ${overLimitItem.balance}.`)
        return
      }

      try {
        setSubmitting(true)
        
        const promises = activeReturns.map(async item => {
          const bookObj = books.find(b => b.title.toLowerCase() === item.title.toLowerCase())
          if (!bookObj) throw new Error(`Book "${item.title}" not found in book master.`)

          return api.createReturn({
            clientId: selectedOrder.clientId,
            bookId: bookObj.id,
            quantity: item.qtyReturned,
            reason: item.reason,
            orderId: selectedOrder.orderId,
            dcNumber: vals.dcNumber || null
          })
        })

        await Promise.all(promises)
        
        message.success('Book returns recorded successfully')
        setModalOpen(false)
        loadData()
      } catch (err) {
        message.error('Failed to record returns: ' + err.message)
      } finally {
        setSubmitting(false)
      }
    })
  }

  const columns = [
    {
      title: 'Client Name',
      dataIndex: 'clientName',
      key: 'clientName',
      render: t => <span style={{ fontWeight: 500 }}>{t}</span>
    },
    {
      title: 'Order ID',
      dataIndex: 'orderId',
      key: 'orderId',
      render: o => o ? <Tag color="blue">{o}</Tag> : '-'
    },
    {
      title: 'DC Number',
      dataIndex: 'dcNumber',
      key: 'dcNumber',
      render: d => d ? <Tag color="purple">{d}</Tag> : '-'
    },
    {
      title: 'Number of Books',
      dataIndex: 'totalQuantity',
      key: 'totalQuantity',
      align: 'center',
      render: q => <span style={{ fontWeight: 600 }}>{q}</span>
    },
    {
      title: 'Refund Amount',
      dataIndex: 'totalRefund',
      key: 'totalRefund',
      align: 'right',
      render: val => <span style={{ fontWeight: 600, color: '#f5222d' }}>-₹{val.toLocaleString()}</span>
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, r) => (
        <Space size={4} wrap>
          {r.reasons.map(reason => (
            <Tag key={reason} color={reasonColors[reason] || 'default'}>{reason}</Tag>
          ))}
        </Space>
      )
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: d => dayjs(d).format('YYYY-MM-DD HH:mm')
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, r) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => setViewRecord(r)}>View</Button>
      )
    }
  ]

  const groupedReturns = groupReturns(returns)
  
  const filteredGroupedReturns = groupedReturns.filter(r => {
    if (!searchText) return true
    return r.orderId && r.orderId.toLowerCase().includes(searchText.trim().toLowerCase())
  })

  const totalRefundAmount = returns.reduce((sum, r) => sum + r.refundAmount, 0)
  const totalReturnedQty = returns.reduce((sum, r) => sum + r.quantity, 0)
  const damageReturnsQty = returns.filter(r => r.reason === 'Damage').reduce((sum, r) => sum + r.quantity, 0)

  return (
    <div>
      <div className="page-header">
        <h2>Returned Books</h2>
        <p>Record and manage customer book returns. Revenue and inventory stock levels will adapt accordingly.</p>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Returned Books', value: totalReturnedQty, prefix: <RollbackOutlined />, color: '#1890ff' },
          { title: 'Revenue Deductions', value: `₹${totalRefundAmount.toLocaleString()}`, prefix: <DollarOutlined />, color: '#f5222d' },
          { title: 'Damaged Books (No Stock Impact)', value: damageReturnsQty, prefix: <WarningOutlined />, color: '#faad14' },
          { title: 'Returned Records', value: groupedReturns.length, prefix: <InboxOutlined />, color: '#722ed1' }
        ].map((s, i) => (
          <Col xs={24} sm={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic
                title={<span style={{ color: '#8c8c8c', fontSize: 13 }}>{s.title}</span>}
                value={s.value}
                prefix={<span style={{ color: s.color }}>{s.prefix}</span>}
                styles={{ content: { fontSize: 20, fontWeight: 700 } }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading return records..." />
        </div>
      ) : (
        <Card className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Input
              placeholder="Search by Order ID (e.g. REC-1046)..."
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              style={{ width: 300 }}
              allowClear
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
              Record Return
            </Button>
          </div>
          <Table dataSource={filteredGroupedReturns.map(g => ({ ...g, key: g.id }))} columns={columns} size="middle" />
        </Card>
      )}

      {/* Record Return Modal */}
      <Modal
        title="Record Returned Books"
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Record"
        confirmLoading={submitting}
        width={720}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="orderId" label="Order ID" rules={[{ required: true, message: 'Please enter an order ID' }]}>
            <Input
              placeholder="Paste or Enter Order ID (e.g. REC-1046)"
              onChange={handleOrderChange}
            />
          </Form.Item>
          <Form.Item name="dcNumber" label="DC Number">
            <Input placeholder="Paste or Enter DC Number" />
          </Form.Item>

          {selectedOrder && (
            <div style={{ marginBottom: 16, padding: '8px 12px', background: '#f5f5f5', borderRadius: '4px' }}>
              <strong>Client Name:</strong> {selectedOrder.school || selectedOrder.clientName}
            </div>
          )}

          {selectedOrder && returnItems.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Returned Books Details:</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600, fontSize: 13 }}>Book Title</th>
                    <th style={{ padding: '8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 80 }}>Ordered</th>
                    <th style={{ padding: '8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 90 }}>Prev. Ret</th>
                    <th style={{ padding: '8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 90 }}>Balance</th>
                    <th style={{ padding: '8px', textAlign: 'center', fontWeight: 600, fontSize: 13, width: 90 }}>Returned</th>
                    <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600, fontSize: 13, width: 180 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {returnItems.map((item, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '8px', fontSize: 13 }}>{item.title}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontSize: 13 }}>{item.qtyOrdered}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontSize: 13, color: item.qtyAlreadyReturned > 0 ? '#fa8c16' : '#8c8c8c' }}>
                        {item.qtyAlreadyReturned}
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center', fontSize: 13, fontWeight: 600, color: item.balance > 0 ? '#52c41a' : '#bfbfbf' }}>
                        {item.balance}
                      </td>
                      <td style={{ padding: '8px' }}>
                        <InputNumber
                          min={0}
                          max={item.balance}
                          disabled={item.balance === 0}
                          value={item.qtyReturned}
                          onChange={(val) => handleItemQtyChange(index, val)}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <Input
                          value={item.reason}
                          disabled={item.balance === 0}
                          placeholder="e.g. Damage, Surplus"
                          onChange={(e) => handleItemReasonChange(index, e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ fontSize: '11px', color: '#8c8c8c', marginTop: '-8px', marginBottom: '12px' }}>
                * Note: Type <strong>"Damage"</strong> (case-insensitive) to prevent returned books from re-entering stock. Type any other reason to increment stock.
              </div>
            </div>
          )}
        </Form>
      </Modal>

      {/* Return Details Modal */}
      <Modal 
        title="Return Details" 
        open={!!viewRecord} 
        onCancel={() => setViewRecord(null)} 
        footer={[
          <Button key="close" onClick={() => setViewRecord(null)}>Close</Button>
        ]}
        width={700}
      >
        {viewRecord && (
          <div>
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Client Name" span={2}>{viewRecord.clientName}</Descriptions.Item>
              <Descriptions.Item label="Order ID">{viewRecord.orderId || '-'}</Descriptions.Item>
              <Descriptions.Item label="DC Number">{viewRecord.dcNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Date">{dayjs(viewRecord.date).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
              <Descriptions.Item label="Total Books">{viewRecord.totalQuantity}</Descriptions.Item>
              <Descriptions.Item label="Total Refund" span={2}>
                <span style={{ fontWeight: 600, color: '#f5222d' }}>-₹{viewRecord.totalRefund.toLocaleString()}</span>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ fontWeight: 600, marginBottom: 8 }}>Returned Books Details:</div>
            <Table
              dataSource={viewRecord.items.map((it, idx) => ({ ...it, key: idx }))}
              columns={[
                { title: 'Book Title', dataIndex: 'bookTitle', key: 'bookTitle', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
                { title: 'Returned Qty', dataIndex: 'quantity', key: 'quantity', align: 'center', render: q => <strong>{q}</strong> },
                { title: 'Refund Amount', dataIndex: 'refundAmount', key: 'refundAmount', align: 'right', render: val => <span style={{ color: '#f5222d' }}>-₹{val.toLocaleString()}</span> },
                { title: 'Status', dataIndex: 'reason', key: 'reason', render: r => <Tag color={reasonColors[r] || 'default'}>{r}</Tag> }
              ]}
              pagination={false}
              size="small"
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
