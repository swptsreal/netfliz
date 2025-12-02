import { MOVIE_KEYS } from '../../../constants/movieKeys'
import { stripTypename } from '@apollo/client/utilities'

export const mapPoster = (values) => {
    const posters = []
    if (values?.posters) {
        const strip = values?.posters.map((poster) => stripTypename(poster))
        posters.push(...strip)
    }

    return posters
}

export const mapAssets = (values) => {
    const assets = []

    if (values?.video && values?.vUrl) {
        const fileResponse = values?.video?.file?.response?.data

        assets.push({
            id: values?.video?.id,
            fileId: values?.video?.fileId || fileResponse?.id,
            name: values?.video?.name || values?.video?.file?.name,
            format: values?.video?.type || values?.video?.file?.type,
            url: values?.vUrl,
            drm: values?.vDrm,
            renditions: values?.vRendition,
            assetType: MOVIE_KEYS.ASSET_TYPE.VIDEO
        })
    }

    if (values?.trailer && values?.tUrl) {
        const fileResponse = values?.trailer?.file?.response?.data

        assets.push({
            id: values?.trailer?.id,
            fileId: values?.trailer?.fileId || fileResponse?.id,
            name: values?.trailer?.name || values?.trailer?.file?.name,
            format: values?.trailer?.type || values?.trailer?.file?.type,
            url: values?.tUrl,
            drm: values?.tDrm,
            renditions: values?.tRendition,
            assetType: MOVIE_KEYS.ASSET_TYPE.TRAILER
        })
    }

    if (values?.subtitles && values?.sUrl) {
        const fileResponse = values?.subtitles?.file?.response?.data

        assets.push({
            id: values?.subtitles?.id,
            fileId: values?.subtitles?.fileId || fileResponse?.id,
            name: values?.subtitles?.name || values?.subtitles?.file?.name,
            format: values?.subtitles?.type || values?.subtitles?.file?.type,
            url: values?.sUrl,
            drm: values?.sDrm,
            renditions: values?.sRendition,
            assetType: MOVIE_KEYS.ASSET_TYPE.SUBTITLE
        })
    }

    return assets
}

export const mapFormValues = (data) => {
    const video = data?.assets?.find(
        (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.VIDEO
    )
    const trailer = data?.assets?.find(
        (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.TRAILER
    )
    const subtitles = data?.assets?.find(
        (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.SUBTITLE
    )

    return {
        ...data,
        video: video,
        vUrl: video?.url,
        vDrm: video?.drm,
        vRendition: video?.renditions,
        trailer: trailer,
        tUrl: trailer?.url,
        tDrm: trailer?.drm,
        tRendition: trailer?.renditions,
        subtitles: subtitles,
        sUrl: subtitles?.url,
        sDrm: subtitles?.drm,
        sRendition: subtitles?.renditions,
        posters: data?.posters
    }
}
