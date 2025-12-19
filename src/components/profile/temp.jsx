import React from 'react'
import JWPlayer from '../player/v3/player'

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
            {/*<AdvancedVideoPlayer*/}
            {/*    videoSrc={'https://cdn.swpts.site/stream/movies/3/master.m3u8'}*/}
            {/*    movieId={51}*/}
            {/*    movieTitle={'Interstellar'}*/}
            {/*    onTimeUpdate={onTimeUpdate}*/}
            {/*    onEnded={onEnded}*/}
            {/*    onError={onError}*/}
            {/*/>*/}

            <JWPlayer
                src={'https://cdn.swpts.site/stream/movies/3/master.m3u8'}
                poster={'https://cdn.swpts.site/stream/movies/3/poster.jpg'}
                className="w-full h-full"
            />
        </div>
    )
}

export default TempProfile
