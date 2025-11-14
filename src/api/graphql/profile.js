import { gql } from '@apollo/client'

export const GET_USER_PROFILES = gql`
    query GetAllProfileByUserId($id: ID!) {
        getAllProfileByUserId(id: $id) {
            id
            name
            avatar
            status
            type
            password
            description
        }
    }
`

export const CREATE_USER_PROFILE = gql`
    mutation CreateProfile($profile: ProfileInput!) {
        createProfile(profile: $profile) {
            id
            name
            avatar
            status
            type
            password
            description
        }
    }
`

export const UPDATE_USER_PROFILE = gql`
    mutation UpdateProfile($id: ID!, $profile: ProfileInput!) {
        updateProfile(id: $id, profile: $profile)
    }
`
