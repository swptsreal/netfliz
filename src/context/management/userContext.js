import { createContext, useContext } from 'react'
import { useQuery } from '@apollo/client'
import { GET_ALL_USERS } from '../../api/graphql/user'

const UserContext = createContext()

export const useUserContext = () => {
    const context = useContext(UserContext)

    if (!context) {
        throw new Error('useUserContext must be used within a UserProvider')
    }

    return context
}

const UserProvider = ({ children }) => {
    const { data, loading } = useQuery(GET_ALL_USERS, {
        variables: {
            page: 0,
            pageSize: 10,
            filter: null,
            sort: null
        }
    })
    return <UserContext.Provider value={{}}>{children}</UserContext.Provider>
}

export default UserProvider
