import { Netfliz_encoder, Netfliz_file } from '../../custom/axios/file'

export async function uploadPoster(formData) {
    const response = await Netfliz_file.post('/upload-poster', formData)
    return response?.data || {}
}

export async function uploadGallery(formData) {
    const response = await Netfliz_file.post('/upload-gallery', formData)
    return response?.data || {}
}

export async function uploadAsset(formData) {
    const response = await Netfliz_file.post('/upload-asset', formData)
    return response?.data || {}
}

export async function uploadMovie(formData) {
    const response = await Netfliz_file.post('/upload-movie', formData)
    return response?.data || {}
}

export async function uploadMovieToEncoder(formData) {
    const response = await Netfliz_encoder.post('/upload', formData)
    return response?.data || {}
}
