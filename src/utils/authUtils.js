import Cookies from 'js-cookie'
import { BASE_DOMAIN } from '../config/Url'

export function saveToken(data) {
    localStorage.setItem('accessToken', data?.accessToken)
    localStorage.setItem('refreshToken', data?.refreshToken)
}

export function removeTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
}

export function getAccessToken() {
    return localStorage.getItem('accessToken');
}

export function getRefreshToken() {
    return localStorage.getItem('refreshToken');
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

export const updateCookie = (accessToken) => {
    Cookies.set('accessToken', accessToken, {
        expires: 30,
        domain: BASE_DOMAIN
    })
}

export const getLanguage = () => {
    return localStorage.getItem('language') || 'vi'
}