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
import UploadProgressFloat from './components/uploader/UploadProgressFloat'
import { useMainManagementContext } from '../../context/management/managementContext'

const { Content, Sider } = Layout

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

const MainManagement = () => {
    const { moviesUploading } = useMainManagementContext()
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

    const onCompleted = () => {}

    const onError = () => {}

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
                <Content
                    style={{
                        margin: '0 16px',
                        height: '100vh'
                    }}
                >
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
                    <UploadProgressFloat
                        movies={moviesUploading}
                        onComplete={onCompleted}
                        onError={onError}
                    />
                </Content>
            </Layout>
        </Layout>
    )
}

export default MainManagement
