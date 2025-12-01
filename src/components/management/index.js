import React, { useState } from 'react'
import {
    DesktopOutlined,
    FileOutlined,
    PieChartOutlined,
    TeamOutlined,
    UserOutlined
} from '@ant-design/icons'
import { Layout, Menu, theme } from 'antd'
import { Outlet, useNavigate } from 'react-router-dom'

const { Header, Content, Footer, Sider } = Layout

function getItem(label, key, icon, children) {
    return {
        key,
        icon,
        children,
        label
    }
}

const items = [
    getItem('Home', '1', <PieChartOutlined />),
    getItem('Movie', 'movie', <DesktopOutlined />, [
        getItem('Phim', 'movie-table'),
        getItem('Phim bộ', 'episode-table'),
        getItem('Thống kê', 'movie-statistic')
    ]),
    getItem('User', 'user', <UserOutlined />, [
        getItem('Người dùng', 'user-table'),
        getItem('Thống kê', 'user-statistic')
    ]),
    getItem('Team', 'team', <TeamOutlined />, [
        getItem('Team 1', '6'),
        getItem('Team 2', '7')
    ]),
    getItem('Files', '8', <FileOutlined />)
]

const AdminHome = () => {
    const [collapsed, setCollapsed] = useState(false)
    const [selectedKeys, setSelectedKeys] = useState(['1'])
    const {
        token: { colorBgContainer, borderRadiusLG }
    } = theme.useToken()

    const navigate = useNavigate()

    function onSelect({ item, key, keyPath, selectedKeys, domEvent }) {
        setSelectedKeys([key])
        const path = keyPath[0]?.split('-') || []
        navigate(path.join('/'))
    }

    return (
        <Layout
            style={{
                minHeight: '100vh'
            }}
        >
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={(value) => setCollapsed(value)}
            >
                <div className="demo-logo-vertical" />
                <Menu
                    defaultSelectedKeys={['1']}
                    mode="inline"
                    items={items}
                    onSelect={onSelect}
                />
            </Sider>
            <Layout>
                {/*<Header*/}
                {/*    style={{*/}
                {/*        padding: 0,*/}
                {/*        background: colorBgContainer*/}
                {/*    }}*/}
                {/*/>*/}
                <Content
                    style={{
                        margin: '0 16px',
                        height: '100vh'
                    }}
                >
                    {/*<Breadcrumb*/}
                    {/*    style={{*/}
                    {/*        margin: '16px 0'*/}
                    {/*    }}*/}
                    {/*>*/}
                    {/*    <Breadcrumb.Item>User</Breadcrumb.Item>*/}
                    {/*    <Breadcrumb.Item>Bill</Breadcrumb.Item>*/}
                    {/*</Breadcrumb>*/}
                    <div
                        style={{
                            padding: 24,
                            minHeight: 360,
                            background: colorBgContainer,
                            borderRadius: borderRadiusLG
                        }}
                    >
                        <Outlet />
                    </div>
                </Content>
                {/*<Footer*/}
                {/*    style={{*/}
                {/*        textAlign: 'center'*/}
                {/*    }}*/}
                {/*>*/}
                {/*    Ant Design ©{new Date().getFullYear()} Created by Ant UED*/}
                {/*</Footer>*/}
            </Layout>
        </Layout>
    )
}

export default AdminHome
