import { call, fork, put, takeEvery } from '@redux-saga/core/effects'
import { signUp } from '../../../../api/common/signup/api'
import { signupError, signupSuccess } from '../../../actions/signup/actions'
import { signupTypes } from '../../../actions/signup/Types'
import { message } from 'antd'
import { loginSuccess } from '../../../actions/login/actions'

function* onSignupStartAsync(action) {
    try {
        const { firstName, lastName, email, password } = action
        const response = yield call(
            signUp,
            firstName,
            lastName,
            email,
            password
        )
        if (response?.success) {
            yield put(signupSuccess())
            yield put(loginSuccess())
        }
    } catch (error) {
        yield put(signupError(error?.message))
        message.error('Đã có lỗi xảy ra. Vui lòng thử lại!')
    }
}

function* onSignup() {
    yield takeEvery(signupTypes.REQUEST, onSignupStartAsync)
}

const signupMiddleware = [fork(onSignup)]

export default signupMiddleware
