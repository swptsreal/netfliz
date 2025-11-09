import { CommonColumns } from '../../components/columns'

export const columns = () => {
    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id'
        },
        {
            title: 'First Name',
            dataIndex: 'firstName',
            key: 'firstName',
            searchable: true
        },
        {
            title: 'Last Name',
            dataIndex: 'lastName',
            key: 'lastName',
            searchable: true
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            searchable: true
        },
        {
            title: 'Role',
            dataIndex: 'role',
            key: 'role'
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status'
        },
        {
            title: 'Actions',
            key: 'actions',
            dataIndex: 'actions'
        }
    ]

    return CommonColumns(columns)
}
