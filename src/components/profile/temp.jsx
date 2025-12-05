import React from 'react'
import AdvancedVideoPlayer from '../player/v2/AdvancedVideoPlayer'
import VideoUploadDemo from '../management/components/progress'

const TempProfile = () => {
    const onTimeUpdate = (time) => {
        console.log(time)
    }

    const onEnded = () => {
        console.log('ended')
    }

    const onError = (error) => {
        console.log(error)
    }

    return (
        <div className="flex flex-col items-center justify-center overflow-auto">
            <p>Trang profile sẽ được cập nhật sau!</p>
            <AdvancedVideoPlayer
                videoSrc={'https://cdn.swpts.site/stream/movies/5/master.m3u8'}
                movieId={51}
                movieTitle={'Interstellar'}
                onTimeUpdate={onTimeUpdate}
                onEnded={onEnded}
                onError={onError}
            />

            <VideoUploadDemo />
        </div>
    )
}

export default TempProfile
