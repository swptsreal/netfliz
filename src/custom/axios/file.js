import axios from 'axios'
import { BASE_ENCODER, BASE_PATH } from '../../config/Url'
import { getLocalJwtToken } from '../../utils/authUtils'

export const Netfliz_file = axios.create({
    baseURL: `${BASE_PATH}/api/v1/file`,
    headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: getLocalJwtToken()
    }
})

export const Netfliz_encoder = axios.create({
    baseURL: `${BASE_ENCODER}/api/v1/videos`,
    headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: getLocalJwtToken()
    }
})
