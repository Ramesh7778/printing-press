import React, { useState } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Badge, Space, Typography } from 'antd'
import {
  DashboardOutlined, BankOutlined, BookOutlined, InboxOutlined,
  ShoppingCartOutlined, CarOutlined, FileTextOutlined, BarChartOutlined,
  UserOutlined, SettingOutlined, BellOutlined, LogoutOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, RollbackOutlined
} from '@ant-design/icons'
import Dashboard from './pages/Dashboard'
import Schools from './pages/Schools'
import BookMaster from './pages/BookMaster'
import Inventory from './pages/Inventory'
import Orders from './pages/Orders'
import Deliveries from './pages/Deliveries'
import Returned from './pages/Returned'
import Invoices from './pages/Invoices'
import Reports from './pages/Reports'
import UserManagement from './pages/UserManagement'
import Settings from './pages/Settings'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/schools', icon: <BankOutlined />, label: 'Clients' },
  { key: '/books', icon: <BookOutlined />, label: 'Add New Book' },
  { key: '/inventory', icon: <InboxOutlined />, label: 'Inventory' },
  { key: '/orders', icon: <ShoppingCartOutlined />, label: 'Orders' },
  { key: '/deliveries', icon: <CarOutlined />, label: 'Deliveries' },
  { key: '/returned', icon: <RollbackOutlined />, label: 'Returned' },
  { key: '/invoices', icon: <FileTextOutlined />, label: 'Invoices' },
  { key: '/reports', icon: <BarChartOutlined />, label: 'Reports & Analytics' },
]

const userMenu = {
  items: [
    { key: 'profile', icon: <UserOutlined />, label: 'My Profile' },
    { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
  ]
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        style={{ background: '#001529', position: 'fixed', height: '100vh', left: 0, top: 0, zIndex: 100 }}
      >
        <div className="logo">
          <BookOutlined className="logo-icon" />
          {!collapsed && <span className="logo-text">BookPress Pro</span>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ borderRight: 0, marginTop: 8, flex: 1 }}
          />
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={[{ key: '/settings', icon: <SettingOutlined />, label: 'Settings' }]}
            onClick={({ key }) => navigate(key)}
            style={{ borderRight: 0, borderTop: '1px solid rgba(255,255,255,0.1)' }}
          />
        </div>
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 220, transition: 'all 0.2s' }}>
        <Header style={{
          padding: '0 24px', background: '#fff', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 99
        }}>
          <Space>
            {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              style: { fontSize: 18, cursor: 'pointer', color: '#595959' },
              onClick: () => setCollapsed(!collapsed)
            })}
            <Typography.Text style={{ color: '#8c8c8c', fontSize: 13 }}>
              {menuItems.find(m => m.key === location.pathname)?.label || 'Dashboard'}
            </Typography.Text>
          </Space>
          <Space size={20}>
            <Badge count={4} size="small">
              <BellOutlined style={{ fontSize: 18, cursor: 'pointer', color: '#595959' }} />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ background: '#1890ff' }} icon={<UserOutlined />} size={32} />
                <span style={{ fontSize: 13, fontWeight: 500 }}>Muthu Kumar</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content className="site-layout-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/schools" element={<Schools />} />
            <Route path="/books" element={<BookMaster />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/deliveries" element={<Deliveries />} />
            <Route path="/returned" element={<Returned />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}
// Trigger rebuild
