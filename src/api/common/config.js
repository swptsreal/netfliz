import { BASE_PATH } from '../../config/Url'
import netflizAxios from '../../custom/axios/base'

const BASE_URL_CONFIG = `${BASE_PATH}/api/v1/configs/active`

export async function getConfigActive() {
    const response = await netflizAxios.get(BASE_URL_CONFIG)

    return response.data || {}
}
