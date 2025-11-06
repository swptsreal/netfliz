import { call, fork, put, takeEvery } from '@redux-saga/core/effects'
import { loginTypes } from '../../../actions/login/Types'
import { getMe } from '../../../../api/common/login/api'
import { clearLogin, loginSuccess } from '../../../actions/login/actions'
import { BASE_HOME } from '../../../../config/Url'

function* onGetMeStartAsync(action) {
    try {
        const me = yield call(getMe)
        if (me?.status === 200 && me?.data) {
            yield put(loginSuccess(me.data))
        }
    } catch (error) {
        yield put(clearLogin())
        window.location.href = `${BASE_HOME}/login`
    }
}

function* onGetMeStart() {
    yield takeEvery(loginTypes.GET_ME, onGetMeStartAsync)
}

const userMiddleware = [fork(onGetMeStart)]

export default userMiddleware