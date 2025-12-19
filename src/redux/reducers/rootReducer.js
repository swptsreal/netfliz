import { combineReducers } from 'redux'
import commonReducer from './common/reducer'
import loginReducer from './login/reducer'
import signupReducer from './signup/reducer'
import playerReducer from './player/reducer'

const rootReducer = combineReducers({
    common: commonReducer,
    login: loginReducer,
    signup: signupReducer,
    player: playerReducer
})

export default rootReducer
