import { gql } from '@apollo/client'

export const GET_ALL_USERS = gql`
    query GetAllUsers(
        $page: Int
        $pageSize: Int
        $sort: String
        $filter: String
    ) {
        getAllUser(
            page: $page
            pageSize: $pageSize
            sort: $sort
            filter: $filter
        ) {
            page
            pageSize
            total
            totalPages
            items {
                id
                email
                firstName
                lastName
                role
                createdAt
                updatedAt
            }
        }
    }
`
