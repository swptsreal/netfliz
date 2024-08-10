import { gql } from '@apollo/client'

export const GET_USER_PROFILES = gql`
    query GetAllProfileByUserId($id: ID!) {
        getAllProfileByUserId(id: $id) {
            id
            userId
            name
            avatar
            status
            type
            password
            description
        }
    }
`
