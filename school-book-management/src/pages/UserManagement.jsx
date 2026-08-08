import React, { useState } from 'react'
import { Table, Tag, Card, Row, Col, Statistic, Button, Space, Modal, Form, Input, Select, Avatar } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, LockOutlined } from '@ant-design/icons'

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

export default function UserManagement() {
  const [users, setUsers] = useState(initialUsers)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [form] = Form.useForm()

  const openAdd = () => { setEditRecord(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (r) => { setEditRecord(r); form.setFieldsValue(r); setModalOpen(true) }
  const handleDelete = (key) => setUsers(u => u.filter(x => x.key !== key))
  const handleSave = () => {
    form.validateFields().then(vals => {
      if (editRecord) {
        setUsers(u => u.map(x => x.key === editRecord.key ? { ...x, ...vals } : x))
      } else {
        setUsers(u => [...u, { ...vals, key: Date.now(), lastLogin: 'Never' }])
      }
      setModalOpen(false)
    })
  }

  const columns = [
    {
      title: 'User', key: 'user', render: (_, r) => (
        <Space>
          <Avatar style={{ background: avatarColors[r.key % 5] }}>{r.name.charAt(0)}</Avatar>
          <div>
            <div style={{ fontWeight: 500, fontSize: 13 }}>{r.name}</div>
            <div style={{ color: '#8c8c8c', fontSize: 12 }}>{r.email}</div>
          </div>
        </Space>
      )
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: r => <Tag color={roleColor[r]}>{r}</Tag> },
    {
      title: 'Permissions', dataIndex: 'role', key: 'perms',
      render: r => (
        <Space wrap size={4}>
          {(rolePermissions[r] || []).slice(0, 4).map(p => <Tag key={p} style={{ fontSize: 11, margin: 0 }}>{p}</Tag>)}
          {(rolePermissions[r] || []).length > 4 && <Tag style={{ fontSize: 11, margin: 0 }}>+{rolePermissions[r].length - 4} more</Tag>}
        </Space>
      )
    },
    { title: 'Last Login', dataIndex: 'lastLogin', key: 'lastLogin', render: t => <span style={{ fontSize: 12, color: '#8c8c8c' }}>{t}</span> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: s => <Tag color={s === 'Active' ? 'green' : 'red'}>{s}</Tag> },
    {
      title: 'Actions', key: 'actions', render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Button size="small" icon={<LockOutlined />} title="Reset Password" />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.key)} />
        </Space>
      )
    },
  ]

  return (
    <div>
      <div className="page-header">
        <h2>User Management</h2>
        <p>Manage system operators, assign roles, and control access permissions.</p>
      </div>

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

      <Card className="stat-card">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add User</Button>
        </div>
        <Table dataSource={users} columns={columns} rowKey="key" size="middle" />
      </Card>

      <Modal
        title={editRecord ? 'Edit User' : 'Add New User'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Save"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}><Input prefix={<UserOutlined />} /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select options={['Admin', 'Manager', 'Operator', 'Accountant'].map(v => ({ value: v }))} />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Active">
            <Select options={[{ value: 'Active' }, { value: 'Inactive' }]} />
          </Form.Item>
          {!editRecord && (
            <Form.Item name="password" label="Password" rules={[{ required: true }]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}
