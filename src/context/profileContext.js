import React, { createContext, useContext, useMemo, useState } from 'react'
import { useAuthedContext } from './authedContext'
import { useAppContext } from './appContext'
import { useQuery } from '@apollo/client'
import { GET_USER_PROFILES } from '../api/graphql/profile'
import { FORM_KEYS } from '../constants/formKeys'

const ProfileContext = createContext({})

export const useProfileContext = () => useContext(ProfileContext)

const ProfileContextProvider = ({ children }) => {
    const { authedUser } = useAuthedContext()
    const { isRequesting } = useAppContext()

    const [formMode, setFormMode] = useState(FORM_KEYS.NONE)
    const [currentProfile, setCurrentProfile] = useState(null)

    const {
        data: profileData,
        loading: profileLoading,
        error: profileError,
        refetch: refetchProfile
    } = useQuery(GET_USER_PROFILES, {
        variables: {
            id: authedUser?.id
        },
        skip: !authedUser
    })

    const contextValue = useMemo(
        () => ({
            currentProfile,
            setCurrentProfile,
            profiles: profileData?.getAllProfileByUserId,
            refetchProfile,
            formMode,
            setFormMode
        }),
        [currentProfile, setCurrentProfile, profileData, formMode]
    )

    return (
        authedUser &&
        !profileLoading &&
        !profileError &&
        !isRequesting && (
            <ProfileContext.Provider value={contextValue}>
                {children}
            </ProfileContext.Provider>
        )
    )
}

export default ProfileContextProvider
