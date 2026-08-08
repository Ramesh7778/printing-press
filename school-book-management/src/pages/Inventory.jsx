import React, { useState, useEffect } from 'react'
import { Table, Tag, Card, Row, Col, Statistic, Input, Select, Space, Button, Progress, Tooltip, InputNumber, Modal, message, Spin } from 'antd'
import { SearchOutlined, WarningOutlined, CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined, SyncOutlined } from '@ant-design/icons'
import { api } from '../services/api'

const statusIcon = {
  Available: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  'Low Stock': <WarningOutlined style={{ color: '#faad14' }} />,
  'Out of Stock': <CloseCircleOutlined style={{ color: '#f5222d' }} />,
  'In Progress': <SyncOutlined spin style={{ color: '#1890ff' }} />
}
const statusColor = { Available: 'green', 'Low Stock': 'orange', 'Out of Stock': 'red', 'In Progress': 'blue' }

export default function Inventory() {
  const [data, setData] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [reorderRecord, setReorderRecord] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadInventory = async () => {
    try {
      setLoading(true)
      const res = await api.getInventory()
      const list = res.value || res || []
      setData(list.map(i => ({
        key: i.id,
        id: i.id,
        code: i.bookCode,
        title: i.bookTitle,
        class: i.class,
        medium: i.medium,
        stock: i.stockQty,
        maxStock: i.maxStock,
        status: i.status,
        percent: i.stockPercent
      })))
    } catch (err) {
      message.error('Failed to load inventory: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInventory()
  }, [])


  const handleReorder = async (id) => {
    try {
      await api.reorderStock(id)
      message.success('Reprint order placed successfully')
      loadInventory()
    } catch (err) {
      message.error('Failed to place reorder: ' + err.message)
    }
  }

  const handleCancelOrder = async () => {
    try {
      // Revert status to available / low stock
      const prevStatus = reorderRecord.stock <= 0 ? 'Out of Stock' : (reorderRecord.stock <= reorderRecord.maxStock * 0.2 ? 'Low Stock' : 'Available')
      await api.updateStock(reorderRecord.id, {
        stockQty: reorderRecord.stock,
        status: prevStatus
      })
      message.success('Reprint order cancelled')
      setReorderRecord(null)
      loadInventory()
    } catch (err) {
      message.error('Failed to cancel order: ' + err.message)
    }
  }

  const handleComplete = async () => {
    try {
      await api.completeReorder(reorderRecord.id)
      message.success('Stock replenished successfully')
      setReorderRecord(null)
      loadInventory()
    } catch (err) {
      message.error('Failed to complete reorder: ' + err.message)
    }
  }

  const filtered = data.filter(i =>
    (statusFilter === 'All' || i.status === statusFilter) &&
    (i.title.toLowerCase().includes(search.toLowerCase()) || i.code.toLowerCase().includes(search.toLowerCase()))
  )

  const columns = [
    { title: 'Book Code', dataIndex: 'code', key: 'code', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'Title', dataIndex: 'title', key: 'title', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: 'Class', dataIndex: 'class', key: 'class' },
    { title: 'Medium', dataIndex: 'medium', key: 'medium', render: m => <Tag color={m === 'English' ? 'geekblue' : m === 'Tamil' ? 'orange' : 'purple'}>{m}</Tag> },
    { title: 'Stock Qty', dataIndex: 'stock', key: 'stock', align: 'center', render: v => <span style={{ fontWeight: 600 }}>{v}</span> },
    { title: 'Max Stock', dataIndex: 'maxStock', key: 'maxStock', align: 'center', render: v => <span style={{ fontWeight: 600 }}>{v}</span> },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: s => <Tag icon={statusIcon[s]} color={statusColor[s]}>{s}</Tag>
    },
  ]

  return (
    <div>
      <div className="page-header">
        <h2>Inventory</h2>
        <p>Monitor stock levels and manage reprint orders before inventory runs out.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Titles', value: data.length, color: '#1890ff' },
          { title: 'Available', value: data.filter(i => i.status === 'Available').length, color: '#52c41a' },
          { title: 'Low Stock', value: data.filter(i => i.status === 'Low Stock').length, color: '#faad14' },
          { title: 'Out of Stock', value: data.filter(i => i.status === 'Out of Stock').length, color: '#f5222d' },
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
          <Spin tip="Loading inventory..." />
        </div>
      ) : (
        <Card className="stat-card">
          <Space style={{ marginBottom: 16 }}>
            <Input
              placeholder="Search books..."
              prefix={<SearchOutlined />}
              style={{ width: 280 }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 160 }}
              options={['All', 'Available', 'Low Stock', 'Out of Stock', 'In Progress'].map(v => ({ value: v }))}
            />
          </Space>
          <Table dataSource={filtered} columns={columns} rowKey="key" size="middle" />
        </Card>
      )}

      <Modal
        title="Update Reorder Status"
        open={!!reorderRecord}
        onCancel={() => setReorderRecord(null)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button key="cancel" danger onClick={handleCancelOrder}>Cancel Order</Button>
            <Button key="complete" type="primary" icon={<CheckCircleOutlined />} onClick={handleComplete}>Completed</Button>
          </div>
        }
      >
        {reorderRecord && (
          <Space direction="vertical" style={{ width: '100%' }}>
            <p><strong>{reorderRecord.title}</strong></p>
            <p>Reordered Qty: <strong>{reorderRecord.maxStock} units</strong></p>
            <p style={{ color: '#8c8c8c' }}>Click <strong>Completed</strong> to mark stock as restocked and update status to <Tag color="green">Available</Tag></p>
          </Space>
        )}
      </Modal>
    </div>
  )
}
