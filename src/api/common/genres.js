import netflizAxios from '../../custom/axios/base'
import { BASE_PATH } from '../../config/Url'

const BASE_MOVIE_GENRES_URL = `${BASE_PATH}/api/v1/movie-genres`

export async function getMovieGenres() {
    const response = await netflizAxios.get(BASE_MOVIE_GENRES_URL)

    return response?.data || {}
}
