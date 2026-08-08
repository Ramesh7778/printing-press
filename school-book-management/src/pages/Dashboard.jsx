import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Avatar, Typography, Progress, Spin } from 'antd'
import {
  ArrowUpOutlined, BookOutlined, ShoppingCartOutlined,
  DollarOutlined, InboxOutlined, ClockCircleOutlined, CheckCircleOutlined
} from '@ant-design/icons'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { api } from '../services/api'

const { Text } = Typography

const salesData = [
  { month: 'Jan', orders: 65, revenue: 42000 },
  { month: 'Feb', orders: 78, revenue: 51000 },
  { month: 'Mar', orders: 90, revenue: 63000 },
  { month: 'Apr', orders: 81, revenue: 57000 },
  { month: 'May', orders: 110, revenue: 74000 },
  { month: 'Jun', orders: 95, revenue: 68000 },
  { month: 'Jul', orders: 125, revenue: 89000 },
]

const pieData = [
  { name: 'English Medium', value: 45 },
  { name: 'Tamil Medium', value: 30 },
  { name: 'Hindi Medium', value: 15 },
  { name: 'Others', value: 10 },
]
const PIE_COLORS = ['#1890ff', '#52c41a', '#faad14', '#f5222d']

const activities = [
  { icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />, text: 'Order #ORD-1042 approved for St. Joseph School', time: '2 min ago' },
  { icon: <ShoppingCartOutlined style={{ color: '#1890ff' }} />, text: 'New order received from Sunrise Academy', time: '18 min ago' },
  { icon: <InboxOutlined style={{ color: '#faad14' }} />, text: 'Low stock alert: Class 5 Maths (Tamil)', time: '1 hr ago' },
  { icon: <DollarOutlined style={{ color: '#52c41a' }} />, text: 'Payment of ₹31,000 received from Holy Cross', time: '3 hr ago' },
  { icon: <ClockCircleOutlined style={{ color: '#f5222d' }} />, text: 'Invoice INV-0089 is overdue by 5 days', time: '5 hr ago' },
]

const orderColumns = [
  { title: 'Client', dataIndex: 'school', key: 'school' },
  { title: 'Books', dataIndex: 'books', key: 'books', align: 'center' },
  { title: 'Amount', dataIndex: 'amount', key: 'amount' },
  {
    title: 'Status', dataIndex: 'status', key: 'status',
    render: s => <Tag color={s === 'Approved' ? 'green' : s === 'Processing' ? 'blue' : s === 'Cancelled' ? 'red' : 'orange'}>{s}</Tag>
  },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const statsData = await api.getDashboardStats()
        setStats(statsData)

        const ordersData = await api.getOrders()
        const list = ordersData.value || ordersData || []
        const sorted = list.sort((a, b) => b.id - a.id).slice(0, 5)
        setRecentOrders(sorted.map(o => ({
          key: o.id,
          school: o.clientName,
          books: o.totalBooks,
          amount: `₹${o.amount.toLocaleString()}`,
          status: o.status
        })))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <Spin size="large" tip="Loading dashboard metrics..." />
      </div>
    )
  }

  const clientStats = stats?.clients || { total: 0, active: 0 }
  const bookStats = stats?.books || { total: 0, active: 0 }
  const invStats = stats?.inventory || { available: 0, lowStock: 0, outOfStock: 0 }
  const orderStats = stats?.orders || { total: 0 }
  const invoiceStats = stats?.invoices || { totalInvoiced: 0, totalOutstanding: 0 }

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Welcome back, Muthu Kumar! Here's what's happening today.</p>
      </div>

      <Row gutter={[16, 16]}>
        {[
          { title: 'Total Orders', value: orderStats.total, prefix: <ShoppingCartOutlined />, color: '#1890ff' },
          { title: 'Book Titles Registered', value: bookStats.total, prefix: <BookOutlined />, color: '#52c41a' },
          { title: 'Total Revenue', value: `₹${invoiceStats.totalInvoiced.toLocaleString()}`, prefix: <DollarOutlined />, color: '#722ed1' },
          { title: 'Outstanding Payments', value: `₹${invoiceStats.totalOutstanding.toLocaleString()}`, prefix: <InboxOutlined />, color: '#f5222d' },
        ].map((s, i) => (
          <Col xs={24} sm={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic
                title={<Text style={{ color: '#8c8c8c', fontSize: 13 }}>{s.title}</Text>}
                value={s.value}
                prefix={<span style={{ color: s.color }}>{s.prefix}</span>}
                styles={{ content: { fontSize: 22, fontWeight: 700 } }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="Revenue & Orders Trend (Demo)" className="stat-card">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1890ff" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#1890ff" fill="url(#rev)" strokeWidth={2} name="Revenue (₹)" />
                <Area type="monotone" dataKey="orders" stroke="#52c41a" fill="none" strokeWidth={2} name="Orders" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Orders by Medium (Demo)" className="stat-card">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={8}>
          <Card title="Inventory Status" className="stat-card">
            {[
              { label: 'Available', count: invStats.available, color: '#52c41a', percent: invStats.total > 0 ? Math.round(invStats.available / invStats.total * 100) : 0 },
              { label: 'Low Stock', count: invStats.lowStock, color: '#faad14', percent: invStats.total > 0 ? Math.round(invStats.lowStock / invStats.total * 100) : 0 },
              { label: 'Out of Stock', count: invStats.outOfStock, color: '#f5222d', percent: invStats.total > 0 ? Math.round(invStats.outOfStock / invStats.total * 100) : 0 },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13 }}>{item.label}</Text>
                  <Text strong style={{ fontSize: 13 }}>{item.count} titles</Text>
                </div>
                <Progress percent={item.percent} strokeColor={item.color} showInfo={false} size="small" />
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Recent Orders" className="stat-card">
            <Table dataSource={recentOrders} columns={orderColumns} pagination={false} size="middle" locale={{ emptyText: 'No recent orders' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={10}>
          <Card title="Monthly Book Production (Demo)" className="stat-card">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#1890ff" radius={[4, 4, 0, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="Recent Activity (Static)" className="stat-card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activities.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <Avatar icon={item.icon} style={{ background: '#f5f5f5', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, display: 'block' }}>{item.text}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{item.time}</Text>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
