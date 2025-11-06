import axios from 'axios'
import { BASE_PATH } from '../../config/Url'
import { getLocalJwtToken } from '../../utils/authUtils'

export const Netfliz_file = axios.create({
    baseURL: `${BASE_PATH}/api/v1/file`,
    headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: getLocalJwtToken()
    }
})