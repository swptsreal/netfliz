import { BASE_PATH } from '../../config/Url'
import netflizAxios from '../../custom/axios/base'

const BASE_URL_LOGIN = `${BASE_PATH}/api/v1/auth/authenticate`
const BASE_URL_TOKEN = `${BASE_PATH}/api/v1/auth/token`
const BASE_URL_ME = `${BASE_PATH}/api/v1/auth/me`
const BASE_URL_REFRESH_TOKEN = `${BASE_PATH}/api/v1/auth/refresh-token`
const BASE_URL_LOG_OUT = `${BASE_PATH}/api/v1/auth/logout`

export async function signIn(email, password, rememberMe) {
    const response = await netflizAxios.post(BASE_URL_LOGIN, {
        email,
        password,
        rememberMe
    })

    return response?.data || {}
}

export async function getToken(email) {
    const response = await netflizAxios.post(BASE_URL_TOKEN, {
        email
    })

    return response?.data || {}
}

export async function getMe(jwtToken) {
    const headers = {}
    if (jwtToken) {
        headers['Authorization'] = `Bearer ${jwtToken}`
    }

    const response = await netflizAxios.get(BASE_URL_ME, {
        headers
    })

    return response?.data || {}
}

export async function refreshToken(refreshToken) {
    if (!refreshToken) {
        return {}
    }

    const response = await netflizAxios.post(BASE_URL_REFRESH_TOKEN, {
        refreshTokenCode: refreshToken
    })

    return response?.data || {}
}

export async function logout() {
    const response = await netflizAxios.post(
        BASE_URL_LOG_OUT,
        {},
        {
            withCredentials: true
        }
    )

    return response?.data || {}
}
