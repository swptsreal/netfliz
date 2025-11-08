import UserProvider from '../../../context/management/userContext'
import React from 'react'
import UserToolbar from './toolbar/UserToolbar'
import UserTable from './table'
import UpdateUserModal from './modal/update'

const UserManagement = () => {
    return (
        <UserProvider>
            <UserToolbar />
            <UserTable />
            <UpdateUserModal />
            {/*<DeleteUserModal />*/}
        </UserProvider>
    )
}

export default UserManagement
