import React, { useState, useEffect } from 'react'
import { Table, Tag, Card, Row, Col, Statistic, Button, Space, Modal, Descriptions, message, Spin, InputNumber, Form, Input } from 'antd'
import { EyeOutlined, PrinterOutlined, DollarOutlined, CreditCardOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../services/api'

const statusColor = { Paid: 'green', Partial: 'blue', Unpaid: 'orange', Overdue: 'red' }

const convertNumberToWords = (num) => {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n2words = (n) => {
    if (n < 20) return a[n];
    const digit = n % 10;
    if (digit === 0) return b[Math.floor(n / 10)] + ' ';
    return b[Math.floor(n / 10)] + '-' + a[digit];
  };

  const formatRupees = (n) => {
    if (n === 0) return 'Zero';
    let str = '';
    const crores = Math.floor(n / 10000000);
    n %= 10000000;
    if (crores > 0) {
      str += formatRupees(crores) + ' Crore ';
    }
    const lakhs = Math.floor(n / 100000);
    n %= 100000;
    if (lakhs > 0) {
      str += n2words(lakhs) + 'Lakh ';
    }
    const thousands = Math.floor(n / 1000);
    n %= 1000;
    if (thousands > 0) {
      str += n2words(thousands) + 'Thousand ';
    }
    const hundreds = Math.floor(n / 100);
    n %= 100;
    if (hundreds > 0) {
      str += n2words(hundreds) + 'Hundred ';
    }
    if (n > 0) {
      if (str !== '') str += 'and ';
      if (n < 20) str += a[n];
      else str += n2words(n);
    }
    return str;
  };

  const parts = Math.round(num * 100) / 100;
  const partsArray = parts.toString().split('.');
  const integerPart = parseInt(partsArray[0]);
  const decimalPart = partsArray[1] ? parseInt(partsArray[1].substring(0, 2)) : 0;

  let words = 'Indian Rupees ' + formatRupees(integerPart).trim();
  if (decimalPart > 0) {
    words += ' and ' + formatRupees(decimalPart).trim() + ' Paise';
  }
  words += ' Only';
  return words;
};



export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [viewRecord, setViewRecord] = useState(null)
  const [payRecord, setPayRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form] = Form.useForm()
  const [ordersList, setOrdersList] = useState([])
  const [clientsList, setClientsList] = useState([])
  const [customGst, setCustomGst] = useState('33AADFS2312L1ZG')
  const [customHsn, setCustomHsn] = useState('4820')
  const [customGstRate, setCustomGstRate] = useState(18)

  const loadInvoices = async () => {
    try {
      setLoading(true)
      const data = await api.getInvoices()
      const list = (data.value || data || []).slice().sort((a, b) => b.id - a.id)
      setInvoices(list.map(i => ({
        key: i.id,
        id: i.id,
        invoiceId: i.invoiceId,
        orderId: i.orderId,
        school: i.clientName,
        clientId: i.clientId,
        date: dayjs(i.date).format('YYYY-MM-DD'),
        dueDate: dayjs(i.dueDate).format('YYYY-MM-DD'),
        amount: i.amount,
        paid: i.paid,
        balance: i.balance,
        status: i.status,
        dcNumber: i.dcNumber
      })))
    } catch (err) {
      message.error('Failed to load invoices: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInvoices()
    api.getOrders().then(data => setOrdersList(data.value || data || [])).catch(err => console.error(err))
    api.getClients().then(data => setClientsList(data.value || data || [])).catch(err => console.error(err))
  }, [])

  const handleRecordPayment = async () => {
    form.validateFields().then(async (vals) => {
      try {
        const newPaid = vals.paid
        const newStatus = newPaid >= payRecord.amount ? 'Paid' : (newPaid > 0 ? 'Partial' : 'Unpaid')
        
        await api.recordPayment(payRecord.id, {
          paid: newPaid,
          status: newStatus
        })

        message.success('Payment recorded successfully')
        setPayRecord(null)
        form.resetFields()
        loadInvoices()
      } catch (err) {
        message.error('Failed to record payment: ' + err.message)
      }
    })
  }

  const totalRevenue = invoices.reduce((a, i) => a + i.amount, 0)
  const totalCollected = invoices.reduce((a, i) => a + i.paid, 0)
  const totalOutstanding = invoices.reduce((a, i) => a + i.balance, 0)

  const columns = [
    { title: 'Invoice ID', dataIndex: 'invoiceId', key: 'invoiceId', render: t => <Tag color="purple">{t}</Tag> },
    { title: 'Order ID', dataIndex: 'orderId', key: 'orderId', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'School', dataIndex: 'school', key: 'school', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: 'Invoice Date', dataIndex: 'date', key: 'date' },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', render: v => `₹${v.toLocaleString()}` },
    { title: 'Paid', dataIndex: 'paid', key: 'paid', render: v => <span style={{ color: '#52c41a', fontWeight: 600 }}>₹{v.toLocaleString()}</span> },
    { title: 'Balance', dataIndex: 'balance', key: 'balance', render: v => <span style={{ color: v > 0 ? '#f5222d' : '#52c41a', fontWeight: 600 }}>₹{v.toLocaleString()}</span> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={statusColor[s]}>{s}</Tag> },
    {
      title: 'Actions', key: 'actions', render: (_, r) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setViewRecord(r)}>View</Button>
          {r.status !== 'Paid' && (
            <Button size="small" type="primary" ghost icon={<CreditCardOutlined />} onClick={() => { setPayRecord(r); form.setFieldsValue({ paid: r.paid }) }}>Pay</Button>
          )}
        </Space>
      )
    },
  ]

  const selectedOrder = ordersList.find(o => o.orderId === viewRecord?.orderId)
  const selectedClient = clientsList.find(c => c.id === viewRecord?.clientId)
  const items = selectedOrder?.items || []

  const subtotal = items.reduce((s, r) => s + r.quantity * r.mrp, 0)
  
  const originalCgst = Math.round(subtotal * 0.09 * 100) / 100
  const originalSgst = Math.round(subtotal * 0.09 * 100) / 100
  const originalTaxTotal = originalCgst + originalSgst
  const deliveryCharges = viewRecord ? (viewRecord.amount - (subtotal + originalTaxTotal) > 0 ? (viewRecord.amount - (subtotal + originalTaxTotal)) : 0) : 0

  const cgstRate = customGstRate / 2
  const sgstRate = customGstRate / 2
  const cgst = Math.round(subtotal * (cgstRate / 100) * 100) / 100
  const sgst = Math.round(subtotal * (sgstRate / 100) * 100) / 100
  const taxTotal = cgst + sgst
  const finalTotal = subtotal + taxTotal + deliveryCharges
  const totalQty = items.reduce((s, r) => s + r.quantity, 0)

  const amountInWords = viewRecord ? convertNumberToWords(finalTotal) : ''
  const taxInWords = viewRecord ? convertNumberToWords(taxTotal) : ''

  const invoiceStyles = `
    .print-invoice-container {
      font-family: Arial, sans-serif;
      font-size: 13px;
      color: #000;
      background: #fff;
      padding: 20px;
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
      box-sizing: border-box;
    }
    .print-invoice-container,
    .print-invoice-container table,
    .print-invoice-container tr,
    .print-invoice-container td,
    .print-invoice-container th,
    .print-invoice-container span,
    .print-invoice-container strong,
    .print-invoice-container h2 {
      font-family: Arial, sans-serif !important;
    }
    .print-invoice-container table {
      width: 100%;
      border-collapse: collapse;
    }
    .print-invoice-container th, .print-invoice-container td {
      border: 1px solid #000;
      padding: 5px 8px;
      vertical-align: top;
      font-size: 13px;
    }
    .print-invoice-container .no-border td {
      border: none;
    }
    @media print {
      body {
        background: #fff !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .print-invoice-container {
        display: block !important;
        background: none !important;
        padding: 0 !important;
        box-shadow: none !important;
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
      }
      @page {
        size: A4 portrait;
        margin: 10mm 10mm;
      }
      body * {
        visibility: hidden !important;
      }
      .ant-modal-root,
      .ant-modal-wrap,
      .ant-modal,
      .ant-modal-content,
      .ant-modal-body,
      .print-invoice-container,
      .print-invoice-container * {
        visibility: visible !important;
      }
      .ant-modal-mask,
      .ant-modal-close,
      .ant-modal-header,
      .ant-modal-footer,
      .ant-modal-wrap::after,
      .ant-btn {
        display: none !important;
      }
      .ant-modal-wrap {
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
      }
      .ant-modal {
        width: 100% !important;
        max-width: 100% !important;
        top: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
      }
      .ant-modal-content {
        background: transparent !important;
        box-shadow: none !important;
        padding: 0 !important;
      }
      
      tr {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      thead {
        display: table-header-group !important;
      }
      tfoot {
        display: table-footer-group !important;
      }
      
      /* Force font size scaling and Arial font family during print */
      .print-invoice-container th,
      .print-invoice-container td,
      .print-invoice-container span,
      .print-invoice-container strong,
      .print-invoice-container td strong,
      .print-invoice-container td span {
        font-family: Arial, sans-serif !important;
      }
      
      /* Target font size attributes to scale them up in Save as PDF */
      .print-invoice-container [style*="font-size: 10px"],
      .print-invoice-container [style*="font-size:10px"] {
        font-size: 12px !important;
      }
      .print-invoice-container [style*="font-size: 11px"],
      .print-invoice-container [style*="font-size:11px"] {
        font-size: 13px !important;
      }
      .print-invoice-container [style*="font-size: 12px"],
      .print-invoice-container [style*="font-size:12px"] {
        font-size: 13px !important;
      }
      .print-invoice-container [style*="font-size: 13px"],
      .print-invoice-container [style*="font-size:13px"] {
        font-size: 14px !important;
      }
    }
  `;

  return (
    <div>
      <div className="page-header">
        <h2>Invoices</h2>
        <p>Generate invoices, monitor payment collections, and track outstanding balances.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Invoiced', value: `₹${totalRevenue.toLocaleString()}`, color: '#1890ff' },
          { title: 'Collected', value: `₹${totalCollected.toLocaleString()}`, color: '#52c41a' },
          { title: 'Outstanding', value: `₹${totalOutstanding.toLocaleString()}`, color: '#f5222d' },
          { title: 'Overdue Invoices', value: invoices.filter(i => i.status === 'Overdue').length, color: '#faad14' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} styles={{ content: { color: s.color, fontWeight: 700 } }}
                prefix={i < 3 ? <DollarOutlined /> : null} />
            </Card>
          </Col>
        ))}
      </Row>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading invoices..." />
        </div>
      ) : (
        <Card className="stat-card">
          <Table dataSource={invoices} columns={columns} rowKey="key" size="middle" />
        </Card>
      )}

      {/* Invoice Details Modal */}
      <Modal 
        title="Invoice Details" 
        open={!!viewRecord} 
        onCancel={() => setViewRecord(null)} 
        footer={[
          <Button key="print" icon={<PrinterOutlined />} onClick={() => window.print()}>Print Invoice</Button>,
          <Button key="close" type="primary" onClick={() => setViewRecord(null)}>Close</Button>
        ]} 
        width={960}
        style={{ top: 20 }}
        styles={{ body: { maxHeight: '80vh', overflowY: 'auto', background: '#f0f2f5', padding: 20 } }}
      >
        {viewRecord && (
          <>
            <style dangerouslySetInnerHTML={{ __html: invoiceStyles }} />
            <div style={{ marginBottom: 16, padding: 12, background: '#fff', borderRadius: 8, display: 'flex', gap: 16, flexWrap: 'wrap', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>Company GSTIN:</span>
                <Input 
                  placeholder="Enter GSTIN/UIN" 
                  value={customGst} 
                  onChange={e => setCustomGst(e.target.value)} 
                />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>HSN/SAC Code (Optional):</span>
                <Input 
                  placeholder="Enter HSN/SAC Code" 
                  value={customHsn} 
                  onChange={e => setCustomHsn(e.target.value)} 
                />
              </div>
              <div style={{ width: 120 }}>
                <span style={{ fontWeight: 500, display: 'block', marginBottom: 4 }}>GST Rate (%):</span>
                <InputNumber 
                  placeholder="GST %" 
                  min={0}
                  max={100}
                  value={customGstRate} 
                  onChange={val => setCustomGstRate(val !== null ? val : 18)} 
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            <div className="print-invoice-container">
              <div style={{ textAlign: 'center', marginBottom: 10 }}>
                <h2 style={{ margin: 0, fontWeight: 'bold', fontSize: 20 }}>Tax Invoice</h2>
              </div>
              <table style={{ border: '2px solid #000', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <td colSpan={4} style={{ width: '50%', border: '1px solid #000', fontSize: '13px', padding: '5px' }}>
                      <strong>Shri Vignesh Prints</strong><br />
                      Old No.33, New No.65, 2nd Street<br />
                      Pudur, Ashok Nagar<br />
                      Chennai - 600 083<br />
                      PH: 044 - 24714196/24896628<br />
                      GSTIN/UIN: {customGst || '-'}<br />
                      State Name: Tamil Nadu, Code : 33<br />
                      E-Mail: vprintschennai1@gmail.com
                    </td>
                    <td colSpan={4} style={{ width: '50%', border: '1px solid #000', padding: 0 }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                        <tbody>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', width: '50%', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Invoice No.</span><br />
                              <strong>{viewRecord.invoiceId}</strong>
                            </td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', width: '50%', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Dated</span><br />
                              <strong>{dayjs(viewRecord.date).format('D-MMM-YYYY')}</strong>
                            </td>
                          </tr>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Delivery Note</span><br />
                              <strong>{viewRecord.dcNumber || '-'}</strong>
                            </td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Mode/Terms of Payment</span><br />
                              <strong>-</strong>
                            </td>
                          </tr>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Supplier's Ref.</span><br />
                              <strong>{viewRecord.invoiceId}</strong>
                            </td>
                            <td style={{ border: 'none', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Other Reference(s)</span><br />
                              <strong>-</strong>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ border: '1px solid #000', fontSize: '13px', padding: '5px' }}>
                      <span style={{ color: '#666', fontSize: '11px' }}>Buyer</span><br />
                      <strong>{selectedClient?.name || viewRecord.school}</strong><br />
                      {selectedClient?.address || 'Chennai'}<br />
                      {selectedClient?.phone && <>PH: {selectedClient.phone}<br /></>}
                      GSTIN/UIN: 33AAAAI3615G1Z6<br />
                      State Name: Tamil Nadu, Code : 33
                    </td>
                    <td colSpan={4} style={{ border: '1px solid #000', padding: 0 }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                        <tbody>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', width: '50%', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Buyer's Order No.</span><br />
                              <strong>{viewRecord.orderId}</strong>
                            </td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', width: '50%', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Dated</span><br />
                              <strong>{dayjs(viewRecord.date).format('D-MMM-YYYY')}</strong>
                            </td>
                          </tr>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Despatch Document No.</span><br />
                              <strong>-</strong>
                            </td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Delivery Note Date</span><br />
                              <strong>-</strong>
                            </td>
                          </tr>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Despatched through</span><br />
                              <strong>-</strong>
                            </td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Destination</span><br />
                              <strong>-</strong>
                            </td>
                          </tr>
                          <tr>
                            <td colSpan={2} style={{ border: 'none', padding: '5px', fontSize: '12px' }}>
                              <span style={{ color: '#666', fontSize: '11px' }}>Terms of Delivery</span><br />
                              <strong>-</strong>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                  <tr style={{ background: '#fdfdfd', fontSize: '12px' }}>
                    <th style={{ border: '1px solid #000', width: '5%', textAlign: 'center', padding: '5px' }}>Sl No.</th>
                    <th style={{ border: '1px solid #000', width: '45%', textAlign: 'left', padding: '5px' }}>Description of Goods</th>
                    <th style={{ border: '1px solid #000', width: '10%', textAlign: 'center', padding: '5px' }}>HSN/SAC</th>
                    <th style={{ border: '1px solid #000', width: '10%', textAlign: 'right', padding: '5px' }}>Quantity</th>
                    <th style={{ border: '1px solid #000', width: '10%', textAlign: 'right', padding: '5px' }}>Rate</th>
                    <th style={{ border: '1px solid #000', width: '5%', textAlign: 'center', padding: '5px' }}>per</th>
                    <th style={{ border: '1px solid #000', width: '5%', textAlign: 'center', padding: '5px' }}>Disc. %</th>
                    <th style={{ border: '1px solid #000', width: '10%', textAlign: 'right', padding: '5px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} style={{ minHeight: '30px' }}>
                      <td style={{ border: '1px solid #000', textAlign: 'center', padding: '5px', fontSize: '12px' }}>{idx + 1}</td>
                      <td style={{ border: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                        <strong>{item.bookTitle}</strong>
                      </td>
                      <td style={{ border: '1px solid #000', textAlign: 'center', padding: '5px', fontSize: '12px' }}>{customHsn || '-'}</td>
                      <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>{item.quantity} nos</strong></td>
                      <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}>{item.mrp.toFixed(2)}</td>
                      <td style={{ border: '1px solid #000', textAlign: 'center', padding: '5px', fontSize: '12px' }}>nos</td>
                      <td style={{ border: '1px solid #000', textAlign: 'center', padding: '5px', fontSize: '12px' }}>-</td>
                      <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>{(item.quantity * item.mrp).toFixed(2)}</strong></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>Output CGST @ {cgstRate}%</strong></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>{cgst.toFixed(2)}</strong></td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>Output SGST @ {sgstRate}%</strong></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>{sgst.toFixed(2)}</strong></td>
                  </tr>
                  {deliveryCharges > 0 && (
                    <tr>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>Delivery Charges</strong></td>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                      <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}><strong>{deliveryCharges.toFixed(2)}</strong></td>
                    </tr>
                  )}
                  <tr style={{ background: '#fafafa', fontWeight: 'bold' }}>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}>Total</td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}>{totalQty} nos</td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', padding: '5px' }}></td>
                    <td style={{ border: '1px solid #000', textAlign: 'right', padding: '5px', fontSize: '12px' }}>₹{finalTotal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td colSpan={8} style={{ border: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                      <span style={{ color: '#666', fontSize: '11px' }}>Amount Chargeable (in words)</span><br />
                      <strong>{amountInWords}</strong>
                      <span style={{ float: 'right', fontStyle: 'italic' }}>E. & O.E</span>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={8} style={{ padding: 0, border: '1px solid #000' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none', textAlign: 'center', fontSize: '11px' }}>
                        <thead>
                          <tr style={{ background: '#fdfdfd' }}>
                            <th rowSpan={2} style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>HSN/SAC</th>
                            <th rowSpan={2} style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Taxable Value</th>
                            <th colSpan={2} style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Central Tax</th>
                            <th colSpan={2} style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>State Tax</th>
                            <th rowSpan={2} style={{ border: 'none', borderBottom: '1px solid #000', padding: '5px' }}>Total Tax Amount</th>
                          </tr>
                          <tr style={{ background: '#fdfdfd' }}>
                            <th style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Rate</th>
                            <th style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Amount</th>
                            <th style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Rate</th>
                            <th style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>{customHsn || '-'}</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', textAlign: 'right', padding: '5px' }}>{subtotal.toFixed(2)}</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>{cgstRate}%</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', textAlign: 'right', padding: '5px' }}>{cgst.toFixed(2)}</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', padding: '5px' }}>{sgstRate}%</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', borderBottom: '1px solid #000', textAlign: 'right', padding: '5px' }}>{sgst.toFixed(2)}</td>
                            <td style={{ border: 'none', borderBottom: '1px solid #000', textAlign: 'right', padding: '5px' }}>{(cgst + sgst).toFixed(2)}</td>
                          </tr>
                          <tr style={{ fontWeight: 'bold', background: '#fafafa' }}>
                            <td style={{ border: 'none', borderRight: '1px solid #000', padding: '5px' }}>Total</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', textAlign: 'right', padding: '5px' }}>{subtotal.toFixed(2)}</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', padding: '5px' }}></td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', textAlign: 'right', padding: '5px' }}>{cgst.toFixed(2)}</td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', padding: '5px' }}></td>
                            <td style={{ border: 'none', borderRight: '1px solid #000', textAlign: 'right', padding: '5px' }}>{sgst.toFixed(2)}</td>
                            <td style={{ border: 'none', textAlign: 'right', padding: '5px' }}>{(cgst + sgst).toFixed(2)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={8} style={{ border: '1px solid #000', padding: '5px', fontSize: '12px' }}>
                      <span style={{ color: '#666', fontSize: '11px' }}>Tax Amount (in words)</span><br />
                      <strong>{taxInWords}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} style={{ width: '35%', border: '1px solid #000', fontSize: '11px', padding: '5px' }}>
                      Company's VAT TIN: 33701424394<br />
                      Company's CST No.: 987368<br />
                      Company's PAN: AADFS2312L<br />
                      <br />
                      <span style={{ fontSize: '10px', color: '#666' }}>Declaration</span><br />
                      We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
                    </td>
                    <td colSpan={3} style={{ width: '35%', border: '1px solid #000', fontSize: '11px', padding: '5px' }}>
                      <strong>Company's Bank Details:</strong><br />
                      Bank Name: Union Bank of India-533105010050027<br />
                      A/c No.: 533105010050027<br />
                      Branch & IFS Code: Vadapalani & UBIN0553310
                    </td>
                    <td colSpan={2} style={{ width: '30%', border: '1px solid #000', textAlign: 'right', position: 'relative', padding: '5px' }}>
                      <span style={{ fontSize: '11px' }}>for Shri Vignesh Prints</span><br /><br /><br /><br />
                      <span style={{ fontSize: '11px', borderTop: '1px solid #333', paddingTop: '4px', display: 'inline-block', width: '100%', textAlign: 'right' }}>Authorised Signatory</span>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={8} style={{ border: '1px solid #000', textAlign: 'center', fontSize: '10px', color: '#666', padding: '5px' }}>
                      This is a Computer Generated Invoice
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </Modal>

      {/* Record Payment Modal */}
      <Modal title="Record Payment" open={!!payRecord} onOk={handleRecordPayment} onCancel={() => setPayRecord(null)} okText="Record">
        {payRecord && (
          <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
            <Descriptions size="small" column={1} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="School">{payRecord.school}</Descriptions.Item>
              <Descriptions.Item label="Invoice ID">{payRecord.invoiceId}</Descriptions.Item>
              <Descriptions.Item label="Invoice Amount">₹{payRecord.amount.toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="Current Balance">₹{payRecord.balance.toLocaleString()}</Descriptions.Item>
            </Descriptions>
            <Form.Item name="paid" label="Amount Paid (₹)" rules={[{ required: true, type: 'number', min: 0, max: payRecord.amount }]}>
              <InputNumber style={{ width: '100%' }} precision={2} />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  )
}
