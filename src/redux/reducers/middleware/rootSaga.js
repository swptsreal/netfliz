import { all } from 'redux-saga/effects'
import layoutData from './layout/data/middleware'
import middleware from './login/middleware'
import permissionData from './permission/middleware'
import signupMiddleware from './signup/middleware'
import tokenMiddleware from './token/middleware'
import userMiddleware from './user/middleware'

export default function* rootSaga() {
    yield all([
        ...layoutData,
        ...middleware,
        ...signupMiddleware,
        ...tokenMiddleware,
        ...permissionData,
        ...userMiddleware,
    ])
}
