import { call, fork, put, takeEvery } from '@redux-saga/core/effects'
import { getMe, logout, signIn } from '../../../../api/common/login'
import {
    clearLogin,
    loginError,
    loginSuccess
} from '../../../actions/login/actions'
import { loginTypes } from '../../../actions/login/Types'
import { message } from 'antd'
import { BASE_HOME } from '../../../../config/Url'
import { clearLocalData, saveToken } from '../../../../utils/authUtils'

function* onLoginStartAsync(action) {
    try {
        const { email, password, rememberMe } = action
        const response = yield call(signIn, email, password, rememberMe)

        if (response?.success) {
            saveToken(response?.data)

            const me = yield call(getMe, response?.data?.accessToken)
            if (me?.success && me?.data) {
                yield put(loginSuccess(me.data))
            }
        }
    } catch (error) {
        yield put(loginError(error?.message))
        message.error(
            error?.response?.data?.message ||
                'Đã có lỗi xảy ra. Vui lòng thử lại sau!'
        )
    }
}

function* onLogin() {
    yield takeEvery(loginTypes.REQUEST, onLoginStartAsync)
}

function* onLogoutStartAsync() {
    try {
        const response = yield call(logout)

        if (response?.success) {
            clearLocalData()
            yield put(clearLogin())

            window.location.href = `${BASE_HOME}/login`
        }
    } catch (error) {
        message.error('Đã có lỗi xảy ra. Vui lòng thử lại!')
    }
}

function* onLogout() {
    yield takeEvery(loginTypes.LOGOUT, onLogoutStartAsync)
}

function* onLoginSuccessStartAsync(action) {
    try {
        if (action?.user && action?.user?.id) {
            yield put(clearLogin())
            window.location.href = `${BASE_HOME}/profile`
        }
    } catch (error) {
        message.error('Đã có lỗi xảy ra. Vui lòng thử lại!')
    }
}

function* onLoginSuccess() {
    yield takeEvery(loginTypes.SUCCESS, onLoginSuccessStartAsync)
}

const middleware = [fork(onLogin), fork(onLogout), fork(onLoginSuccess)]

export default middleware
