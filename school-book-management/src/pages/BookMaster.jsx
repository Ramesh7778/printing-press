import React, { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Modal, Form, Input, Select, InputNumber, Card, Row, Col, Statistic, message, Spin } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import { api } from '../services/api'

export default function BookMaster() {
  const [books, setBooks] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [form] = Form.useForm()

  const [classes, setClasses] = useState(['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)])
  const [subjects, setSubjects] = useState(['Mathematics', 'Science', 'Tamil', 'English', 'Hindi', 'Social Science', 'Physics', 'Chemistry', 'Biology', 'Computer Science'])
  const [newClass, setNewClass] = useState('')
  const [newSubject, setNewSubject] = useState('')

  const loadBooks = async () => {
    try {
      setLoading(true)
      const data = await api.getBooks()
      const list = data.value || data || []
      setBooks(list.map(b => ({ ...b, key: b.id })))
      
      // Collect classes and subjects from data dynamically
      const uniqueClasses = Array.from(new Set(list.map(b => b.class).filter(Boolean)))
      setClasses(s => Array.from(new Set([...s, ...uniqueClasses])))

      const uniqueSubjects = Array.from(new Set(list.map(b => b.subject).filter(Boolean)))
      setSubjects(s => Array.from(new Set([...s, ...uniqueSubjects])))
      
    } catch (err) {
      message.error('Failed to load books: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.code.toLowerCase().includes(search.toLowerCase()) ||
    b.class.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => { setEditRecord(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (r) => { setEditRecord(r); form.setFieldsValue(r); setModalOpen(true) }
  
  const handleDelete = async (id) => {
    try {
      await api.deleteBook(id)
      message.success('Book deleted successfully')
      loadBooks()
    } catch (err) {
      message.error('Failed to delete book: ' + err.message)
    }
  }

  const handleSave = () => {
    form.validateFields().then(async (vals) => {
      try {
        const payload = {
          title: vals.title,
          isbn: vals.isbn || '',
          class: vals.class,
          subject: vals.subject,
          medium: vals.medium || 'English',
          mrp: vals.mrp,
          status: vals.status || 'Active'
        }

        if (editRecord) {
          await api.updateBook(editRecord.id, payload)
          message.success('Book updated successfully')
        } else {
          await api.createBook(payload)
          message.success('Book added successfully')
        }
        setModalOpen(false)
        loadBooks()
      } catch (err) {
        message.error('Failed to save book: ' + err.message)
      }
    })
  }

  const columns = [
    { title: 'Book Code', dataIndex: 'code', key: 'code', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'Title', dataIndex: 'title', key: 'title', render: t => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: 'ISBN', dataIndex: 'isbn', key: 'isbn', render: t => <span style={{ fontSize: 12, color: '#8c8c8c' }}>{t}</span> },
    { title: 'Class', dataIndex: 'class', key: 'class' },
    { title: 'Subject', dataIndex: 'subject', key: 'subject' },
    { title: 'Medium', dataIndex: 'medium', key: 'medium', render: m => <Tag color={m === 'English' ? 'geekblue' : m === 'Tamil' ? 'orange' : 'purple'}>{m}</Tag> },
    { title: 'MRP (₹)', dataIndex: 'mrp', key: 'mrp', align: 'right', render: v => <span style={{ fontWeight: 600, color: '#52c41a' }}>₹{v}</span> },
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

  return (
    <div>
      <div className="page-header">
        <h2>Add New Book</h2>
        <p>Register and manage the master catalog of all textbooks.</p>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { title: 'Total Titles', value: books.length, color: '#1890ff' },
          { title: 'Active Titles', value: books.filter(b => b.status === 'Active').length, color: '#52c41a' },
          { title: 'Avg. MRP', value: books.length > 0 ? `₹${Math.round(books.reduce((a, b) => a + b.mrp, 0) / books.length)}` : '₹0', color: '#722ed1' },
        ].map((s, i) => (
          <Col xs={12} lg={8} key={i}>
            <Card className="stat-card">
              <Statistic title={s.title} value={s.value} styles={{ content: { color: s.color, fontWeight: 700 } }} />
            </Card>
          </Col>
        ))}
      </Row>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0' }}>
          <Spin tip="Loading books..." />
        </div>
      ) : (
        <Card className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <Input
              placeholder="Search by title, code or class..."
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Book</Button>
          </div>
          <Table dataSource={filtered} columns={columns} rowKey="key" size="middle" />
        </Card>
      )}

      <Modal
        title={editRecord ? 'Edit Book' : 'Add New Book'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Save"
        width={640}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={16}><Form.Item name="title" label="Book Title" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="isbn" label="ISBN"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="class" label="Class" rules={[{ required: true }]}>
              <Select
                options={classes.map(v => ({ value: v }))}
                showSearch
                dropdownRender={menu => (
                  <>
                    {menu}
                    <div style={{ display: 'flex', gap: 8, padding: '8px 8px 4px' }}>
                      <Input
                        size="small"
                        placeholder="New class"
                        value={newClass}
                        onChange={e => setNewClass(e.target.value)}
                        onKeyDown={e => e.stopPropagation()}
                      />
                      <Button
                        size="small"
                        type="primary"
                        icon={<PlusOutlined />}
                        disabled={!newClass.trim() || classes.includes(newClass.trim())}
                        onClick={() => { setClasses(s => [...s, newClass.trim()]); setNewClass('') }}
                      />
                    </div>
                  </>
                )}
              />
            </Form.Item></Col>
            <Col span={8}><Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
              <Select
                options={subjects.map(v => ({ value: v }))}
                showSearch
                dropdownRender={menu => (
                  <>
                    {menu}
                    <div style={{ display: 'flex', gap: 8, padding: '8px 8px 4px' }}>
                      <Input
                        size="small"
                        placeholder="New subject"
                        value={newSubject}
                        onChange={e => setNewSubject(e.target.value)}
                        onKeyDown={e => e.stopPropagation()}
                      />
                      <Button
                        size="small"
                        type="primary"
                        icon={<PlusOutlined />}
                        disabled={!newSubject.trim() || subjects.includes(newSubject.trim())}
                        onClick={() => { setSubjects(s => [...s, newSubject.trim()]); setNewSubject('') }}
                      />
                    </div>
                  </>
                )}
              />
            </Form.Item></Col>
            <Col span={8}><Form.Item name="medium" label="Medium" initialValue="English">
              <Select options={['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada'].map(v => ({ value: v }))} />
            </Form.Item></Col>
            <Col span={8}><Form.Item name="mrp" label="MRP (₹)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item></Col>
            <Col span={8}><Form.Item name="status" label="Status" initialValue="Active">
              <Select options={[{ value: 'Active' }, { value: 'Inactive' }]} />
            </Form.Item></Col>
          </Row>
        </Form>
      </Modal>
    </div>
  )
}
