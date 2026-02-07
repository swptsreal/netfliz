import Cookies from 'js-cookie'

export function saveToken(data) {
    localStorage.setItem('accessToken', data?.accessToken)
    localStorage.setItem('refreshToken', data?.refreshToken)
}

export function removeTokens() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
}

export function getAccessToken() {
    return localStorage.getItem('accessToken')
}

export function getRefreshToken() {
    return localStorage.getItem('refreshToken')
}

export function clearLocalData() {
    window.localStorage.clear()
    window.sessionStorage.clear()
    Cookies.remove('accessToken')
    Cookies.remove('refreshToken')
}

export const getLocalJwtToken = () => {
    const localToken = window.localStorage.getItem('accessToken')
    if (!localToken) {
        return null
    }
    return `Bearer ${localToken}`
}

export const getLanguage = () => {
    return localStorage.getItem('language') || 'vi'
}
