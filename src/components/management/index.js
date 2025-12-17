import React from 'react'
import MainManagementContextProvider from '../../context/management/managementContext'
import MainManagement from './management'

const Management = () => {
    return (
        <MainManagementContextProvider>
            <MainManagement />
        </MainManagementContextProvider>
    )
}

export default Management
