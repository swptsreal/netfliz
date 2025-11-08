import React from 'react'
import { Table } from 'antd'
import { columns } from './columns'

const UserTable = () => {
    return (
        <Table
            columns={columns()}
            dataSource={[]}
            scroll={{
                y: 600
            }}
        />
    )
}

export default UserTable
