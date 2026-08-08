import React, { useState, useEffect } from 'react'
import { Table, Tag, Card, Row, Col, Statistic, Button, Space, Modal, Form, Input, Select, DatePicker, message, Spin } from 'antd'
import { PlusOutlined, EyeOutlined, PrinterOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../services/api'

const statusColor = { Pending: 'default', Dispatched: 'blue', 'In Transit': 'orange', Delivered: 'green', Returned: 'red' }

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([])
  const [orders, setOrders] = useState([])
  const [clients, setClients] = useState([])
  const [books, setBooks] = useState([])
  
  const [addOpen, setAddOpen] = useState(false)
  const [viewRecord, setViewRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form] = Form.useForm()

  const [selectedOrder, setSelectedOrder] = useState(null)
  const [dcNumber, setDcNumber] = useState('')
  const [remarks, setRemarks] = useState('ew)')
  const [modeOfTransport, setModeOfTransport] = useState('')
  const [itemDescs, setItemDescs] = useState({})
  const [viewModeOfTransport, setViewModeOfTransport] = useState('')
  const [viewItemDescs, setViewItemDescs] = useState({})

  const getItemDescs = (items) => {
    const map = {}
    ;(items || []).forEach((item, index) => {
      const book = books.find(b => b.title.toLowerCase() === (item.title || item.bookTitle || '').toLowerCase())
      map[String(item.title || item.bookTitle || index)] = book 
        ? `Printing Charges for ${item.title || item.bookTitle}\nSize ${book.class} - ${book.medium} Medium | Subject: ${book.subject}`
        : `Printing Charges for ${item.title || item.bookTitle}`
    })
    return map
  }

  const getFinancialYear = () => {
    const d = new Date()
    const yr = d.getFullYear() % 100
    const month = d.getMonth()
    if (month >= 3) {
      return `${yr}-${yr + 1}`
    } else {
      return `${yr - 1}-${yr}`
    }
  }

  const loadDeliveries = async () => {
    try {
      setLoading(true)
      const data = await api.getDeliveries()
      const list = data.value || data || []
      const sortedList = [...list].sort((a, b) => b.id - a.id)
      setDeliveries(sortedList.map(d => ({
        key: d.id,
        id: d.id,
        deliveryId: d.deliveryId,
        orderId: d.orderId,
        school: d.clientName,
        clientId: d.clientId,
        city: d.city || '-',
        dispatchDate: d.dispatchDate ? dayjs(d.dispatchDate).format('YYYY-MM-DD') : '-',
        deliveryDate: d.deliveryDate ? dayjs(d.deliveryDate).format('YYYY-MM-DD') : '-',
        books: d.books,
        amount: d.amount,
        status: d.status,
        dcNumber: d.dcNumber
      })))
      
      const ords = await api.getOrders()
      setOrders(ords.value || ords || [])

      const clientData = await api.getClients()
      setClients(clientData.value || clientData || [])

      const bookData = await api.getBooks()
      setBooks(bookData.value || bookData || [])
    } catch (err) {
      message.error('Failed to load deliveries: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDeliveries()
  }, [])

  useEffect(() => {
    if (viewRecord) {
      const order = orders.find(o => o.orderId === viewRecord.orderId)
      setViewItemDescs(getItemDescs(order?.items || []))
      setViewModeOfTransport('')
    }
  }, [viewRecord])

  const handleAdd = () => {
    form.validateFields().then(async (vals) => {
      try {
        const order = orders.find(o => o.orderId === vals.orderId)
        if (!order) return

        const client = clients.find(c => c.id === order.clientId)

        await api.createDelivery({
          orderId: order.orderId,
          clientId: order.clientId,
          dcNumber: vals.dcNumber || dcNumber,
          city: client ? client.city : '',
          dispatchDate: new Date().toISOString(),
          deliveryDate: null,
          books: order.totalBooks,
          amount: order.amount
        })

        message.success('Delivery record created and Challan generated')
        setAddOpen(false)
        form.resetFields()
        setSelectedOrder(null)
        setItemDescs({})
        setModeOfTransport('')
        loadDeliveries()
      } catch (err) {
        message.error('Failed to create delivery: ' + err.message)
      }
    })
  }

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateDeliveryStatus(id, status)
      message.success('Delivery status updated')
      loadDeliveries()
    } catch (err) {
      message.error('Failed to update status: ' + err.message)
    }
  }

  const handleOrderIdChange = (e) => {
    const orderId = e.target.value.trim()
    const order = orders.find(o => o.orderId.toLowerCase() === orderId.toLowerCase())
    if (order) {
      setSelectedOrder(order)
      const yr = getFinancialYear()
      const generatedDc = `${170 + deliveries.length}/${yr}`
      setDcNumber(generatedDc)
      form.setFieldsValue({
        dcNumber: generatedDc,
        remarks: 'ew)'
      })
      setItemDescs(getItemDescs(order.items || []))
    } else {
      setSelectedOrder(null)
    }
  }

  const handlePrint = () => {
    const printContent = document.getElementById('printable-challan').outerHTML
    const win = window.open('', '_blank', 'width=800,height=900')
    win.document.write(`
      <html>
        <head>
          <title>Delivery Challan</title>
          <style>
            body { margin: 0; padding: 20px; background-color: #fff; }
            @media print {
              body { padding: 0; }
              #printable-challan { border: 1px solid #000 !important; width: 100% !important; max-width: 100% !important; }
            }
            #printable-challan textarea, #printable-challan input {
              border: none !important;
              background: transparent !important;
              outline: none !important;
              resize: none !important;
              box-shadow: none !important;
            }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `)
    win.document.close()
  }

  const renderChallanLayout = (order, client, dcNo, date, remarksVal, modeVal = '', descMap = {}) => {
    if (!order) return null
    const items = order.items || []

    return (
      <div id="printable-challan" style={{
        backgroundColor: '#fff0f3',
        color: '#000',
        fontFamily: "'Times New Roman', Times, serif",
        padding: '24px',
        border: '1px solid #333',
        width: '100%',
        maxWidth: '750px',
        margin: '0 auto',
        boxSizing: 'border-box',
        fontSize: '13px',
        lineHeight: '1.4',
        borderRadius: '4px'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', position: 'relative', borderBottom: '3px double #333', paddingBottom: '10px' }}>
          <div style={{ float: 'right', textAlign: 'right', fontSize: '9px', lineHeight: '1.2' }}>
            TIN NO: 33701424394<br />
            CST: 987368 Dt. 01.04.2009<br />
            PAN NO: AADFS2312L
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', fontFamily: 'Georgia, serif', letterSpacing: '0.5px' }}>Shri Vignesh Prints</div>
          <div style={{ fontSize: '11px', margin: '3px 0' }}>
            Old #33 (New #60), 2nd Street, Pudur, Ashok Nagar, Chennai - 600083.<br />
            Tel: 044-24714196 / 24895626 | e-mail: vigneshprints@gmail.com / vigneshprintschn@gmail.com
          </div>
          <div style={{ fontSize: '9px', color: '#444', marginTop: '4px', textAlign: 'left', lineHeight: '1.2' }}>
            <strong>Our Bank Details for payments:</strong> 1) Union Bank of India, Vadapalani Branch, Chennai CC A/c No: 533101010050027 IFSC: UBIN0553310 (5th Letter zero) 2) Canara Bank, Ashok Nagar Branch, Chennai Current A/c No: 3580710369 IFSC: CNRB0003580 (5th Letter zero)
          </div>
        </div>

        {/* Title */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0' }}>
          <div style={{ width: '33%' }}></div>
          <div style={{ width: '33%', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', textDecoration: 'underline', letterSpacing: '1px' }}>DELIVERY CHALLAN</div>
          <div style={{ width: '33%', textAlign: 'right', fontSize: '10px', fontStyle: 'italic' }}>(Duplicate)</div>
        </div>

        {/* Recipient and Meta grid */}
        <div style={{ display: 'flex', border: '1px solid #333', marginBottom: '12px' }}>
          {/* Recipient Address */}
          <div style={{ width: '60%', padding: '8px', borderRight: '1px solid #333' }}>
            <div style={{ fontWeight: 'bold', textDecoration: 'underline', marginBottom: '4px', fontSize: '11px' }}>To</div>
            <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{client?.name || order.school || order.clientName}</div>
            <div style={{ whiteSpace: 'pre-line', marginTop: '4px', fontSize: '12px' }}>
              {client?.address || 'Address not specified'}<br />
              {client?.city || ''} {client?.phone ? `| Tel: ${client.phone}` : ''}
            </div>
          </div>
          {/* Metadata Grid */}
          <div style={{ width: '40%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #333', flex: 1 }}>
              <div style={{ width: '45%', padding: '6px', borderRight: '1px solid #333', fontWeight: 'bold' }}>D.C. No:</div>
              <div style={{ width: '55%', padding: '6px', fontFamily: 'monospace', fontWeight: 'bold' }}>{dcNo}</div>
            </div>
            <div style={{ display: 'flex', borderBottom: '1px solid #333', flex: 1 }}>
              <div style={{ width: '45%', padding: '6px', borderRight: '1px solid #333', fontWeight: 'bold' }}>Date:</div>
              <div style={{ width: '55%', padding: '6px' }}>{date}</div>
            </div>
            <div style={{ display: 'flex', borderBottom: '1px solid #333', flex: 1 }}>
              <div style={{ width: '45%', padding: '6px', borderRight: '1px solid #333', fontWeight: 'bold' }}>Process No:</div>
              <div style={{ width: '55%', padding: '6px', fontFamily: 'monospace' }}>{order.id}</div>
            </div>
            <div style={{ display: 'flex', flex: 1 }}>
              <div style={{ width: '45%', padding: '6px', borderRight: '1px solid #333', fontWeight: 'bold' }}>Date:</div>
              <div style={{ width: '55%', padding: '6px' }}>{dayjs(order.date).format('DD-MM-YYYY')}</div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #333', marginBottom: '12px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #333', background: 'rgba(0,0,0,0.02)' }}>
              <th style={{ borderRight: '1px solid #333', padding: '6px', width: '50px', textAlign: 'center' }}>Sl.No</th>
              <th style={{ borderRight: '1px solid #333', padding: '6px', textAlign: 'left' }}>Description</th>
              <th style={{ padding: '6px', width: '110px', textAlign: 'right' }}>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              const book = books.find(b => b.title.toLowerCase() === (item.title || item.bookTitle || '').toLowerCase())
              const defaultDesc = book 
                ? `Printing Charges for ${item.title || item.bookTitle}\nSize ${book.class} - ${book.medium} Medium | Subject: ${book.subject}`
                : `Printing Charges for ${item.title || item.bookTitle}`
              const descKey = String(item.title || item.bookTitle || index)
              const desc = descMap[descKey] !== undefined && descMap[descKey] !== null ? descMap[descKey] : defaultDesc

              return (
                <tr key={index} style={{ borderBottom: '1px solid #333' }}>
                  <td style={{ borderRight: '1px solid #333', padding: '8px', textAlign: 'center', verticalAlign: 'top' }}>{index + 1}</td>
                  <td style={{ borderRight: '1px solid #333', padding: '8px', verticalAlign: 'top' }}>
                    <span style={{ whiteSpace: 'pre-line' }}>{desc}</span>
                  </td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', verticalAlign: 'top', fontFamily: 'monospace' }}>{item.qty || item.quantity} nos</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Mode of Transport */}
        <div style={{ border: '1px solid #333', padding: '6px', marginBottom: '12px', fontSize: '12px' }}>
          <strong>Mode of Transport : </strong> {modeVal || '—'}
        </div>

        {/* Remarks */}
        <div style={{ border: '1px solid #333', padding: '6px', marginBottom: '12px', fontSize: '12px' }}>
          <strong>Remarks : </strong> {remarksVal || 'ew)'}
        </div>

        {/* Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', paddingTop: '10px' }}>
          <div style={{ width: '45%', textAlign: 'left' }}>
            <div style={{ fontSize: '11px', fontStyle: 'italic', marginBottom: '35px' }}>Received the above materials in good condition</div>
            <div style={{ borderTop: '1px dashed #333', display: 'inline-block', width: '85%', paddingTop: '4px', fontSize: '11px' }}>Receiver's Signature with Rubber Stamp</div>
          </div>
          <div style={{ width: '45%', textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '35px', fontSize: '12px' }}>For Shri Vignesh Prints</div>
            <div style={{ borderTop: '1px dashed #333', width: '85%', textAlign: 'center', paddingTop: '4px', fontSize: '11px' }}>Authorised Signatory</div>
          </div>
        </div>

        {/* Footer disclaimer */}
        <div style={{ textAlign: 'center', fontSize: '10px', color: '#666', marginTop: '16px', borderTop: '1px solid #ddd', paddingTop: '4px' }}>
          This is a Computer Generated Delivery Challan
        </div>
      </div>
    )
  }

  const columns = [
    { title: 'Delivery ID', dataIndex: 'deliveryId', key: 'deliveryId', render: t => <Tag color="purple">{t}</Tag> },
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'School', dataIndex: 'school', key: 'school', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: 'City', dataIndex: 'city', key: 'city' },
    { title: 'Dispatch Date', dataIndex: 'dispatchDate', key: 'dispatchDate' },
    { title: 'Date of Delivery', dataIndex: 'deliveryDate', key: 'deliveryDate' },
    { title: 'Books', dataIndex: 'books', key: 'books', align: 'center' },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (s, r) => (
        <Select value={s} size="small" style={{ width: 120 }} onChange={val => handleStatusChange(r.id, val)}
          options={['Pending', 'Dispatched', 'In Transit', 'Delivered', 'Returned'].map(v => ({ value: v }))} />
      )
    },
    {
      title: 'Actions', key: 'actions', render: (_, r) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => setViewRecord(r)}>View</Button>
      )
    },
  ]

  const matchedOrderForView = viewRecord ? orders.find(o => o.orderId === viewRecord.orderId) : null
  const matchedClientForView = viewRecord ? clients.find(c => c.id === viewRecord.clientId) : null

  return (
    <div>
      <div className="page-header">
        <h2>Deliveries</h2>
        <p>Manage dispatch dates, vehicles, and shipment status for book deliveries.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Deliveries', value: deliveries.length, color: '#1890ff' },
          { title: 'In Transit', value: deliveries.filter(d => d.status === 'In Transit').length, color: '#faad14' },
          { title: 'Delivered', value: deliveries.filter(d => d.status === 'Delivered').length, color: '#52c41a' },
          { title: 'Pending', value: deliveries.filter(d => d.status === 'Pending').length, color: '#8c8c8c' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} valueStyle={{ color: s.color, fontWeight: 700 }} />
            </Card>
          </Col>
        ))}
      </Row>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading deliveries..." />
        </div>
      ) : (
        <Card className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>New Delivery</Button>
          </div>
          <Table dataSource={deliveries} columns={columns} rowKey="key" size="middle" />
        </Card>
      )}

      {/* View Delivery details and Challan */}
      <Modal 
        title="Delivery Details & Challan Preview" 
        open={!!viewRecord} 
        onCancel={() => setViewRecord(null)} 
        width={800}
        footer={[
          <Button key="close" onClick={() => setViewRecord(null)}>Close</Button>,
          <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>Print Challan</Button>
        ]}
      >
        <div style={{ maxHeight: '70vh', overflowY: 'auto', padding: '10px 0' }}>
          {viewRecord && (
            <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>Mode of Transport:</span>
                  <Input
                    placeholder="e.g. Lorry / Van / Courier"
                    value={viewModeOfTransport}
                    onChange={e => setViewModeOfTransport(e.target.value)}
                  />
                </div>
              </div>
              {(matchedOrderForView?.items || []).length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>Item Descriptions:</span>
                  {(matchedOrderForView.items || []).map((item, index) => {
                    const key = String(item.title || item.bookTitle || index)
                    return (
                      <div key={key} style={{ marginBottom: 8 }}>
                        <span style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 2 }}>Item {index + 1}: {item.title || item.bookTitle}</span>
                        <Input.TextArea
                          placeholder="Description"
                          autoSize={{ minRows: 2, maxRows: 6 }}
                          value={viewItemDescs[key] || ''}
                          onChange={e => setViewItemDescs(prev => ({ ...prev, [key]: e.target.value }))}
                        />
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
          {viewRecord && matchedOrderForView ? (
            renderChallanLayout(
              matchedOrderForView,
              matchedClientForView,
              viewRecord.dcNumber,
              viewRecord.dispatchDate,
              'ew)',
              viewModeOfTransport,
              viewItemDescs
            )
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
              Order details not found. Showing DB data:<br />
              <strong>Delivery ID:</strong> {viewRecord?.deliveryId} | <strong>School:</strong> {viewRecord?.school}
            </div>
          )}
        </div>
      </Modal>

      {/* New Delivery and Challan Generator */}
      <Modal 
        title="New Delivery Challan Generator" 
        open={addOpen} 
        onOk={handleAdd} 
        onCancel={() => { setAddOpen(false); setSelectedOrder(null); form.resetFields(); setItemDescs({}); setModeOfTransport('') }} 
        okText="Create Delivery Record"
        width={800}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="orderId" label="Order ID" rules={[{ required: true, message: 'Please enter an order ID' }]}>
                <Input
                  placeholder="Paste or Enter Order ID (e.g. REC-1046)"
                  onChange={handleOrderIdChange}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="dcNumber" label="DC Number">
                <Input onChange={(e) => setDcNumber(e.target.value)} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="remarks" label="Remarks" initialValue="ew)">
                <Input onChange={(e) => setRemarks(e.target.value)} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="modeOfTransport" label="Mode of Transport">
                <Input placeholder="e.g. Lorry / Van / Courier" onChange={(e) => setModeOfTransport(e.target.value)} />
              </Form.Item>
            </Col>
          </Row>
        </Form>

        {selectedOrder && (
          <div style={{ marginTop: 20 }}>
            <div style={{ marginBottom: 12, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
              <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>Item Descriptions:</span>
              {(selectedOrder.items || []).map((item, index) => {
                const key = String(item.title || item.bookTitle || index)
                return (
                  <div key={key} style={{ marginBottom: 8 }}>
                    <span style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 2 }}>Item {index + 1}: {item.title || item.bookTitle}</span>
                    <Input.TextArea
                      placeholder="Description"
                      autoSize={{ minRows: 2, maxRows: 6 }}
                      value={itemDescs[key] || ''}
                      onChange={e => setItemDescs(prev => ({ ...prev, [key]: e.target.value }))}
                    />
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 600, fontSize: '14px' }}>Challan Preview:</span>
              <Button type="dashed" icon={<PrinterOutlined />} onClick={handlePrint}>Print Preview</Button>
            </div>
            <div style={{ border: '1px solid #d9d9d9', padding: '16px', background: '#f5f5f5', borderRadius: '4px', display: 'flex', justifyContent: 'center' }}>
              {renderChallanLayout(
                selectedOrder,
                clients.find(c => c.id === selectedOrder.clientId),
                dcNumber,
                dayjs().format('DD-MM-YYYY'),
                remarks,
                modeOfTransport,
                itemDescs
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
