import React from 'react'
import { Card, Row, Col, Table, Tag, Button, Select, DatePicker, Space, Statistic } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts'

const monthlySales = [
  { month: 'Jan', sales: 42000, expenses: 18000, profit: 24000 },
  { month: 'Feb', sales: 51000, expenses: 21000, profit: 30000 },
  { month: 'Mar', sales: 63000, expenses: 26000, profit: 37000 },
  { month: 'Apr', sales: 57000, expenses: 23000, profit: 34000 },
  { month: 'May', sales: 74000, expenses: 30000, profit: 44000 },
  { month: 'Jun', sales: 68000, expenses: 28000, profit: 40000 },
  { month: 'Jul', sales: 89000, expenses: 35000, profit: 54000 },
]

const topBooks = [
  { title: 'Mathematics Textbook', orders: 480, revenue: 57600 },
  { title: 'Science Explorer', orders: 420, revenue: 58800 },
  { title: 'English Grammar', orders: 390, revenue: 56550 },
  { title: 'Social Science', orders: 350, revenue: 54250 },
  { title: 'Biology Guide', orders: 310, revenue: 65100 },
]

const schoolWise = [
  { school: 'St. Joseph School', orders: 8, amount: 142000 },
  { school: 'Sunrise Academy', orders: 12, amount: 198000 },
  { school: 'Govt. High School', orders: 6, amount: 89000 },
  { school: 'Holy Cross School', orders: 5, amount: 74000 },
  { school: 'Vidya Mandir', orders: 7, amount: 112000 },
]

const mediumData = [
  { name: 'English', value: 62 },
  { name: 'Tamil', value: 28 },
  { name: 'Hindi', value: 10 },
]
const COLORS = ['#1890ff', '#52c41a', '#faad14']

export default function Reports() {
  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Reports & Analytics</h2>
          <p>Analytical charts and downloadable reports for sales, expenses, and inventory.</p>
        </div>
        <Space>
          <Select defaultValue="2025" options={['2025', '2024', '2023'].map(v => ({ value: v }))} style={{ width: 100 }} />
          <Button icon={<DownloadOutlined />} type="primary">Export Report</Button>
        </Space>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Revenue (YTD)', value: '₹4,44,000', color: '#1890ff' },
          { title: 'Total Expenses (YTD)', value: '₹1,81,000', color: '#f5222d' },
          { title: 'Net Profit (YTD)', value: '₹2,63,000', color: '#52c41a' },
          { title: 'Books Sold (YTD)', value: '12,840', color: '#722ed1' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} styles={{ content: { color: s.color, fontWeight: 700 } }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Monthly Revenue vs Expenses" className="stat-card">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="sales" fill="#1890ff" name="Revenue" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#ff7875" name="Expenses" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Sales by Medium" className="stat-card">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={mediumData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                  {mediumData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Profit Trend" className="stat-card">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="profit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#52c41a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#52c41a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
                <Area type="monotone" dataKey="profit" stroke="#52c41a" fill="url(#profit)" strokeWidth={2} name="Profit" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top Selling Books" className="stat-card">
            <Table
              dataSource={topBooks.map((b, i) => ({ ...b, key: i }))}
              columns={[
                { title: 'Book Title', dataIndex: 'title', key: 'title', render: t => <span style={{ fontSize: 13 }}>{t}</span> },
                { title: 'Orders', dataIndex: 'orders', key: 'orders', align: 'center' },
                { title: 'Revenue', dataIndex: 'revenue', key: 'revenue', render: v => <span style={{ color: '#52c41a', fontWeight: 600 }}>₹{v.toLocaleString()}</span> },
              ]}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="School-wise Order Summary" className="stat-card">
            <Table
              dataSource={schoolWise.map((s, i) => ({ ...s, key: i }))}
              columns={[
                { title: 'School', dataIndex: 'school', key: 'school', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
                { title: 'Total Orders', dataIndex: 'orders', key: 'orders', align: 'center' },
                { title: 'Total Amount', dataIndex: 'amount', key: 'amount', render: v => `₹${v.toLocaleString()}` },
                { title: 'Avg. Order Value', key: 'avg', render: (_, r) => `₹${Math.round(r.amount / r.orders).toLocaleString()}` },
                {
                  title: 'Share', key: 'share', render: (_, r) => {
                    const total = schoolWise.reduce((a, s) => a + r.amount, 0)
                    const pct = Math.round((r.amount / 615000) * 100)
                    return <Tag color="blue">{pct}%</Tag>
                  }
                },
              ]}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
