import netflizAxios from '../../custom/axios/base'
import { BASE_PATH } from '../../config/Url'

const MOVIE_METADATA_BASE_URL = `${BASE_PATH}/api/v1/movie-metadata`

export async function getMovieMetadata() {
    const response = await netflizAxios.get(MOVIE_METADATA_BASE_URL)

    return response.data || {}
}
