import netflizAxios from '../../../custom/axios/base'
import { BASE_PATH } from '../../../config/Url'

const BASE_URL_SIGNUP = `${BASE_PATH}/api/v1/auth/register`

export async function signUp (firstName, lastName, email, password){
    const response = await netflizAxios.post(
        BASE_URL_SIGNUP,
        {
            firstName,
            lastName,
            email,
            password
        },
        {
            withCredentials: true
        }
    )

    return response?.data || {}
}
