import netflizAxios from '../../custom/axios/base'
const movieUrl = '/movies'

export const getMovies = () => {
    netflizAxios.get(movieUrl)
        .then((res) => {
            return res.data || []
        })
        .catch((err) => {
            console.error(err)
        })
}

export const getMovieById = (id) => {
    netflizAxios.get(`${movieUrl}/${id}`)
        .then((res) => {
            return res.data || {}
        })
        .catch((err) => {
            console.error(err)
        })
}
