import React from 'react'
import AdvancedVideoPlayer from '../player/v2/AdvancedVideoPlayer'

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
        <div className="w-screen h-screen flex flex-col items-center justify-center">
            <p>Trang profile sẽ được cập nhật sau!</p>
            <AdvancedVideoPlayer
                videoSrc={
                    'https://cdn.swpts.site/stream/movies/51/original/playlist.m3u8'
                }
                movieId={51}
                movieTitle={'Interstellar'}
                onTimeUpdate={onTimeUpdate}
                onEnded={onEnded}
                onError={onError}
            />

            {/*<VideoPlayer*/}
            {/*    videoSrc={*/}
            {/*        'https://cdn.swpts.site/stream/movies/51/original/playlist.m3u8'*/}
            {/*    }*/}
            {/*/>*/}
        </div>
    )
}

export default TempProfile
