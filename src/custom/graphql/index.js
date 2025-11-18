import { setContext } from '@apollo/client/link/context'
import { ApolloClient, from, HttpLink, InMemoryCache, Observable } from '@apollo/client'
import { onError } from '@apollo/client/link/error'
import { message } from 'antd'
import { t } from 'i18next'
import { GRAPHQL_URL } from '../../config/Url'
import { clearLocalData, getLanguage, getLocalJwtToken, getRefreshToken } from '../../utils/authUtils'
import { refreshToken } from '../../api/common/login'

const authLink = setContext((_, { headers }) => {
    return {
        headers: {
            ...headers,
            'Content-Type': 'application/json',
            authorization: getLocalJwtToken(),
            'Accept-Language': getLanguage()
        }
    }
})

const refreshTokenAuth = async () => {
    try {
        const response = await refreshToken(getRefreshToken())
        const { accessToken } = response.data

        return accessToken
    } catch (err) {
        throw err
    }
}

const httpLink = new HttpLink({
    uri: GRAPHQL_URL
})

let isRefreshing = false
let pendingRequests = []

const resolvePendingRequests = (token) => {
    pendingRequests.map((callback) => callback(token))
    pendingRequests = []
}

const retryAccessToken = (operation, forward) => {
    if (isRefreshing) {
        // If we're already refreshing the token, queue this request
        return new Observable((observer) => {
            pendingRequests.push((token) => {
                operation.setContext(({ headers = {} }) => ({
                    headers: {
                        ...headers,
                        authorization: token,
                        'Accept-Language': getLanguage()
                    }
                }))

                const subscriber = {
                    next: observer.next.bind(observer),
                    error: observer.error.bind(observer),
                    complete: observer.complete.bind(observer)
                }

                forward(operation).subscribe(subscriber)
            })
        })
    }

    isRefreshing = true

    return new Observable((observer) => {
        refreshTokenAuth()
            .then((token) => {
                operation.setContext(({ headers = {} }) => ({
                    headers: {
                        ...headers,
                        authorization: token,
                        'Accept-Language': getLanguage()
                    }
                }))

                // Resolve all pending requests with the new token
                resolvePendingRequests(token)

                // Retry the failed request
                const subscriber = {
                    next: observer.next.bind(observer),
                    error: (err) => {
                        if (err.statusCode === 401 || err.statusCode === 403) {
                            // If we still get 401/403 after refresh, clear auth and redirect
                            clearLocalData()
                            message.error(t('notification.session_expired'))
                        }
                        observer.error(err)
                    },
                    complete: observer.complete.bind(observer)
                }

                forward(operation).subscribe(subscriber)
            })
            .catch((error) => {
                // Clear all pending requests
                pendingRequests = []
                message.error(t('notification.401'))
                observer.error(error)
                clearLocalData()
            })
            .finally(() => {
                isRefreshing = false
            })
    })
}

function errorLink() {
    return onError(({ graphQLErrors, networkError, operation, forward }) => {
        if (networkError) {
            if (typeof window !== 'undefined' && !window.navigator.onLine) {
                message.error(
                    'Kết nối mạng không ổn định. Vui lòng kiểm tra lại kết nối.'
                )
                return
            }

            // Handle network errors that might be auth related
            if (
                networkError.statusCode === 401 ||
                networkError.statusCode === 403
            ) {
                return retryAccessToken(operation, forward)
            }

            message.error('Có lỗi kết nối xảy ra. Vui lòng thử lại sau.')
            return
        }

        if (graphQLErrors) {
            for (const err of graphQLErrors) {
                const errorCode = err?.extensions?.code
                const statusCode = err?.extensions?.exception?.statusCode

                // Handle specific error cases
                if (errorCode === 'Internal Server Error') {
                    console.error('Internal Server Error:', err)
                    message.error('Lỗi hệ thống. Vui lòng thử lại sau.')
                    continue
                }

                if (err?.extensions?.exception?.errno === 404) {
                    message.error('Không tìm thấy tài nguyên!')
                    continue
                }

                // Handle authentication/authorization errors
                if (
                    statusCode === 401 ||
                    statusCode === 403 ||
                    errorCode === 'UNAUTHENTICATED' ||
                    errorCode === 'FORBIDDEN'
                ) {
                    return retryAccessToken(operation, forward)
                }

                // Log other errors
                console.error(`[GraphQL error]:`, err)
                const errorMessage = err.message || 'Có lỗi xảy ra!'
                if (!errorMessage.includes('Access denied')) {
                    message.error(errorMessage)
                }
            }
        }
    })
}

export const client = new ApolloClient({
    link: from([errorLink(), authLink, httpLink]),
    cache: new InMemoryCache()
})
