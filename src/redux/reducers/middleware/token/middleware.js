import { call, put, takeEvery, fork } from '@redux-saga/core/effects'
import { loginSuccess, logoutStart } from '../../../actions/login/actions'
import { loginTypes } from '../../../actions/login/Types'
import { getMe, getToken } from '../../../../api/common/login/api'
import { message } from 'antd'
import { saveToken } from '../../../../utils/authUtils'

function* onGetTokenStartAsync(action) {
    try {
        const { email } = action

        const response = yield call(getToken, email)

        if (response?.success && response?.data) {
            saveToken(response.data)

            const me = yield call(getMe, response.data.accessToken)
            if (me?.success && me?.data) {
                yield put(loginSuccess(me.data))
            }
        }
    } catch (error) {
        // Nếu lỗi lấy token thì logout
        yield put(logoutStart())
        message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!')
    }
}

function* onGetToken() {
    yield takeEvery(loginTypes.GET_TOKEN_REQUEST, onGetTokenStartAsync)
}

const tokenMiddleware = [fork(onGetToken)]

export default tokenMiddleware
