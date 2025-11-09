import React, { useEffect, useState } from 'react'
import { Table } from 'antd'
import { columns } from './columns'
import { useUserContext } from '../../../../context/management/userContext'
import { userMapper } from './mapper'

const UserTable = () => {
    const { users, loadingUser, refetchUser, setModalMode, setCurrentUser } =
        useUserContext()
    const [dataSource, setDataSource] = useState([])
    const [tableParams, setTableParams] = useState({
        pagination: {
            current: 1,
            pageSize: 10,
            total: 0
        }
    })

    useEffect(() => {
        refetchUser({
            page: tableParams?.pagination?.current - 1,
            pageSize: tableParams?.pagination?.pageSize
        })
    }, [tableParams?.pagination?.current, tableParams?.pagination?.pageSize])

    useEffect(() => {
        if (users) {
            setDataSource(
                userMapper(setModalMode, setCurrentUser, users?.items)
            )
            setTableParams({
                pagination: {
                    current: users?.page + 1,
                    pageSize: users?.pageSize,
                    total: users?.total
                }
            })
        }
    }, [users])

    return (
        <Table
            columns={columns()}
            dataSource={dataSource}
            pagination={tableParams?.pagination}
            loading={loadingUser}
            scroll={{
                y: 600
            }}
        />
    )
}

export default UserTable
