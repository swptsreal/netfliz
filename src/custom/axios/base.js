import axios from 'axios'
import { BASE_PATH } from '../../config/Url'
import {
    getLocalJwtToken,
    getRefreshToken,
    saveToken
} from '../../utils/authUtils'
import { refreshToken } from '../../api/common/login'

const netflizAxios = axios.create({
    baseURL: `${BASE_PATH}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: getLocalJwtToken()
    }
})

netflizAxios.interceptors.request.use(
    (config) => {
        const excludedUrls = ['/auth/login', '/auth/refresh']
        if (!excludedUrls.some((url) => config.url.includes(url))) {
            const accessToken = getLocalJwtToken()
            if (accessToken) config.headers.Authorization = accessToken
        }
        return config
    },
    (error) => Promise.reject(error)
)

// ===== Xử lý refresh token khi gặp lỗi =====
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) prom.reject(error)
        else prom.resolve(token)
    })
    failedQueue = []
}

netflizAxios.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        if (
            originalRequest.url.includes('/auth/authenticate') ||
            originalRequest.url.includes('/auth/refresh-token')
        ) {
            return Promise.reject(error)
        }

        // Nếu lỗi là 401 hoặc 403
        if (
            (error.response?.status === 401 ||
                error.response?.status === 403) &&
            !originalRequest._retry
        ) {
            if (isRefreshing) {
                // Nếu đang refresh, chờ token mới
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject })
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`
                        return netflizAxios(originalRequest)
                    })
                    .catch((err) => Promise.reject(err))
            }

            originalRequest._retry = true
            isRefreshing = true

            try {
                const tokenRefresh = getRefreshToken()
                if (!tokenRefresh) {
                    console.log('No token refresh found.')
                    return Promise.reject()
                }

                // Gọi API refresh token
                const res = refreshToken(tokenRefresh)

                const { accessToken, refreshToken } = res.data
                saveToken(res?.data)

                netflizAxios.defaults.headers.Authorization = `Bearer ${accessToken}`
                processQueue(null, accessToken)

                // Retry lại request ban đầu
                return netflizAxios(originalRequest)
            } catch (err) {
                processQueue(err, null)
                window.location.href = '/login'
                return Promise.reject(err)
            } finally {
                isRefreshing = false
            }
        }

        return Promise.reject(error)
    }
)

export default netflizAxios
