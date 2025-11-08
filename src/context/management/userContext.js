import { createContext, useContext, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import { GET_ALL_USERS } from '../../api/graphql/user'
import { FORM_KEYS } from '../../constants/formKeys'

const UserContext = createContext()

export const useUserContext = () => {
    const context = useContext(UserContext)

    if (!context) {
        throw new Error('useUserContext must be used within a UserProvider')
    }

    return context
}

const UserProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null)
    const [modalMode, setModalMode] = useState(FORM_KEYS.CREATE)
    const { data, loading, refetch } = useQuery(GET_ALL_USERS, {
        variables: {
            page: 0,
            pageSize: 10,
            filter: null,
            sort: null
        }
    })

    console.log('current user', currentUser)

    const contextValue = useMemo(() => {
        return {
            users: data?.getAllUser,
            loadingUser: loading,
            refetchUser: refetch,
            currentUser,
            setCurrentUser,
            modalMode,
            setModalMode
        }
    }, [data, loading, currentUser, modalMode])

    return (
        <UserContext.Provider value={contextValue}>
            {children}
        </UserContext.Provider>
    )
}

export default UserProvider
