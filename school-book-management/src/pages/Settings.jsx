import React, { useState } from 'react'
import { Card, Form, Input, Button, Switch, Select, Row, Col, Avatar, Upload, Tabs, Typography, Space, message, Table, Tag, Modal, Statistic } from 'antd'
import { UserOutlined, LockOutlined, BellOutlined, BgColorsOutlined, UploadOutlined, SaveOutlined, BuildOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'

const { Text } = Typography

const initialUsers = [
  { key: 1, name: 'Muthu Kumar', email: 'muthu@bookpress.in', phone: '9876543210', role: 'Admin', status: 'Active', lastLogin: '2025-07-08 09:30' },
  { key: 2, name: 'Priya Rajan', email: 'priya@bookpress.in', phone: '9876543211', role: 'Manager', status: 'Active', lastLogin: '2025-07-08 08:15' },
  { key: 3, name: 'Suresh Kumar', email: 'suresh@bookpress.in', phone: '9876543212', role: 'Operator', status: 'Active', lastLogin: '2025-07-07 17:45' },
  { key: 4, name: 'Anitha Devi', email: 'anitha@bookpress.in', phone: '9876543213', role: 'Accountant', status: 'Active', lastLogin: '2025-07-08 10:00' },
  { key: 5, name: 'Ravi Shankar', email: 'ravi@bookpress.in', phone: '9876543214', role: 'Operator', status: 'Inactive', lastLogin: '2025-06-30 14:20' },
]
const roleColor = { Admin: 'red', Manager: 'blue', Operator: 'green', Accountant: 'purple' }
const rolePermissions = {
  Admin: ['Dashboard', 'Schools', 'Books', 'Inventory', 'Orders', 'Deliveries', 'Invoices', 'Reports', 'Users', 'Settings'],
  Manager: ['Dashboard', 'Schools', 'Books', 'Inventory', 'Orders', 'Deliveries', 'Invoices', 'Reports'],
  Operator: ['Dashboard', 'Orders', 'Deliveries', 'Inventory'],
  Accountant: ['Dashboard', 'Invoices', 'Reports'],
}
const avatarColors = ['#1890ff', '#52c41a', '#722ed1', '#faad14', '#f5222d']

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false)
  const [profileForm] = Form.useForm()
  const [businessForm] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const [users, setUsers] = useState(initialUsers)
  const [userModalOpen, setUserModalOpen] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [userForm] = Form.useForm()

  const openAddUser = () => { setEditUser(null); userForm.resetFields(); setUserModalOpen(true) }
  const openEditUser = (r) => { setEditUser(r); userForm.setFieldsValue(r); setUserModalOpen(true) }
  const handleDeleteUser = (key) => setUsers(u => u.filter(x => x.key !== key))
  const handleSaveUser = () => {
    userForm.validateFields().then(vals => {
      if (editUser) {
        setUsers(u => u.map(x => x.key === editUser.key ? { ...x, ...vals } : x))
      } else {
        setUsers(u => [...u, { ...vals, key: Date.now(), lastLogin: 'Never' }])
      }
      setUserModalOpen(false)
    })
  }

  const handleSave = (formName) => message.success(`${formName} updated successfully!`)

  const userManagementTab = (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Users', value: users.length, color: '#1890ff' },
          { title: 'Active Users', value: users.filter(u => u.status === 'Active').length, color: '#52c41a' },
          { title: 'Admins', value: users.filter(u => u.role === 'Admin').length, color: '#f5222d' },
          { title: 'Operators', value: users.filter(u => u.role === 'Operator').length, color: '#722ed1' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} styles={{ content: { color: s.color, fontWeight: 700 } }} />
            </Card>
          </Col>
        ))}
      </Row>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAddUser}>Add User</Button>
      </div>
      <Table
        dataSource={users} rowKey="key" size="middle"
        columns={[
          { title: 'User', key: 'user', render: (_, r) => (
            <Space>
              <Avatar style={{ background: avatarColors[r.key % 5] }}>{r.name.charAt(0)}</Avatar>
              <div>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{r.name}</div>
                <div style={{ color: '#8c8c8c', fontSize: 12 }}>{r.email}</div>
              </div>
            </Space>
          )},
          { title: 'Phone', dataIndex: 'phone', key: 'phone' },
          { title: 'Role', dataIndex: 'role', key: 'role', render: r => <Tag color={roleColor[r]}>{r}</Tag> },
          { title: 'Permissions', dataIndex: 'role', key: 'perms', render: r => (
            <Space wrap size={4}>
              {(rolePermissions[r] || []).slice(0, 4).map(p => <Tag key={p} style={{ fontSize: 11, margin: 0 }}>{p}</Tag>)}
              {(rolePermissions[r] || []).length > 4 && <Tag style={{ fontSize: 11, margin: 0 }}>+{rolePermissions[r].length - 4} more</Tag>}
            </Space>
          )},
          { title: 'Last Login', dataIndex: 'lastLogin', key: 'lastLogin', render: t => <span style={{ fontSize: 12, color: '#8c8c8c' }}>{t}</span> },
          { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={s === 'Active' ? 'green' : 'red'}>{s}</Tag> },
          { title: 'Actions', key: 'actions', render: (_, r) => (
            <Space>
              <Button size="small" icon={<EditOutlined />} onClick={() => openEditUser(r)} />
              <Button size="small" icon={<LockOutlined />} title="Reset Password" />
              <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteUser(r.key)} />
            </Space>
          )},
        ]}
      />
      <Modal title={editUser ? 'Edit User' : 'Add New User'} open={userModalOpen} onOk={handleSaveUser} onCancel={() => setUserModalOpen(false)} okText="Save">
        <Form form={userForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}><Input prefix={<UserOutlined />} /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select options={['Admin', 'Manager', 'Operator', 'Accountant'].map(v => ({ value: v }))} />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Active">
            <Select options={[{ value: 'Active' }, { value: 'Inactive' }]} />
          </Form.Item>
          {!editUser && (
            <Form.Item name="password" label="Password" rules={[{ required: true }]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )

  const profileTab = (
    <Row gutter={32}>
      <Col xs={24} md={6} style={{ textAlign: 'center', marginBottom: 24 }}>
        <Avatar size={100} style={{ background: '#1890ff', fontSize: 40 }}>M</Avatar>
        <div style={{ marginTop: 12 }}>
          <Upload showUploadList={false}>
            <Button icon={<UploadOutlined />} size="small">Change Photo</Button>
          </Upload>
        </div>
        <Text strong style={{ display: 'block', marginTop: 12 }}>Muthu Kumar</Text>
        <Text type="secondary" style={{ fontSize: 12 }}>Administrator</Text>
      </Col>
      <Col xs={24} md={18}>
        <Form form={profileForm} layout="vertical" initialValues={{ name: 'Muthu Kumar', email: 'muthu@bookpress.in', phone: '9876543210', designation: 'Administrator' }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="name" label="Full Name"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="designation" label="Designation"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="email" label="Email"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="phone" label="Phone"><Input /></Form.Item></Col>
          </Row>
          <Button type="primary" icon={<SaveOutlined />} onClick={() => handleSave('Profile')}>Save Profile</Button>
        </Form>
      </Col>
    </Row>
  )

  const businessTab = (
    <Form form={businessForm} layout="vertical" initialValues={{ company: 'BookPress Pro', gst: '33AABCP1234A1Z5', address: '12, Anna Salai, Chennai - 600002', phone: '044-2345678', email: 'info@bookpress.in', website: 'www.bookpress.in' }}>
      <Row gutter={16}>
        <Col span={12}><Form.Item name="company" label="Company Name"><Input /></Form.Item></Col>
        <Col span={12}><Form.Item name="gst" label="GST Number"><Input /></Form.Item></Col>
        <Col span={24}><Form.Item name="address" label="Address"><Input.TextArea rows={2} /></Form.Item></Col>
        <Col span={12}><Form.Item name="phone" label="Business Phone"><Input /></Form.Item></Col>
        <Col span={12}><Form.Item name="email" label="Business Email"><Input /></Form.Item></Col>
        <Col span={12}><Form.Item name="website" label="Website"><Input /></Form.Item></Col>
      </Row>
      <Button type="primary" icon={<SaveOutlined />} onClick={() => handleSave('Business details')}>Save Business Details</Button>
    </Form>
  )

  const securityTab = (
    <Row>
      <Col xs={24} md={12}>
        <Form form={passwordForm} layout="vertical">
          <Form.Item name="current" label="Current Password" rules={[{ required: true }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item name="new" label="New Password" rules={[{ required: true, min: 8 }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item name="confirm" label="Confirm New Password" rules={[{ required: true }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Button type="primary" icon={<SaveOutlined />} onClick={() => handleSave('Password')}>Update Password</Button>
        </Form>
      </Col>
    </Row>
  )

  const notificationsTab = (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {[
        { label: 'Low Stock Alerts', desc: 'Get notified when book stock falls below minimum level', defaultChecked: true },
        { label: 'New Order Notifications', desc: 'Receive alerts when a new order is placed', defaultChecked: true },
        { label: 'Payment Reminders', desc: 'Send reminders for overdue invoices', defaultChecked: true },
        { label: 'Delivery Updates', desc: 'Notify on delivery status changes', defaultChecked: false },
        { label: 'Weekly Reports', desc: 'Receive weekly summary reports via email', defaultChecked: false },
      ].map((n, i) => (
        <Card key={i} size="small" style={{ borderRadius: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Text strong style={{ fontSize: 14 }}>{n.label}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>{n.desc}</Text>
            </div>
            <Switch defaultChecked={n.defaultChecked} />
          </div>
        </Card>
      ))}
    </Space>
  )

  const appearanceTab = (
    <Space direction="vertical" size={16}>
      <Card size="small" style={{ borderRadius: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Text strong>Dark Mode</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>Switch between light and dark theme</Text>
          </div>
          <Switch checked={darkMode} onChange={setDarkMode} />
        </div>
      </Card>
      <Card size="small" style={{ borderRadius: 8 }}>
        <Form layout="vertical">
          <Form.Item label="Language" style={{ marginBottom: 0 }}>
            <Select defaultValue="en" style={{ width: 200 }}
              options={[{ value: 'en', label: 'English' }, { value: 'ta', label: 'Tamil' }, { value: 'hi', label: 'Hindi' }]} />
          </Form.Item>
        </Form>
      </Card>
      <Card size="small" style={{ borderRadius: 8 }}>
        <Form layout="vertical">
          <Form.Item label="Date Format" style={{ marginBottom: 0 }}>
            <Select defaultValue="dd-mm-yyyy" style={{ width: 200 }}
              options={['DD-MM-YYYY', 'MM-DD-YYYY', 'YYYY-MM-DD'].map(v => ({ value: v.toLowerCase(), label: v }))} />
          </Form.Item>
        </Form>
      </Card>
    </Space>
  )

  return (
    <div>
      <div className="page-header">
        <h2>Settings</h2>
        <p>Manage your profile, security credentials, and application preferences.</p>
      </div>

      <Card className="stat-card">
        <Tabs defaultActiveKey="profile" items={[
          { key: 'profile', label: <span><UserOutlined /> Profile</span>, children: profileTab },
          { key: 'business', label: <span><BuildOutlined /> Business</span>, children: businessTab },
          { key: 'security', label: <span><LockOutlined /> Security</span>, children: securityTab },
          { key: 'notifications', label: <span><BellOutlined /> Notifications</span>, children: notificationsTab },
          { key: 'appearance', label: <span><BgColorsOutlined /> Appearance</span>, children: appearanceTab },
          { key: 'users', label: <span><UserOutlined /> User Management</span>, children: userManagementTab },
        ]} />
      </Card>
    </div>
  )
}
