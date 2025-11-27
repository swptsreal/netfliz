import React, { useRef } from 'react'
import VideoPlayer from './VideoPlayer'
import { videoJsOptions } from './videoOptions'

const TestPlayer = ({ src }) => {
    const ref = useRef()
    const testSrc =
        'https://netfliz.s3.ap-southeast-1.amazonaws.com/movies/spider-man-no-way-home/202502121741_no-way-home.mp4'
    const testPoster =
        'https://netfliz.s3.ap-southeast-1.amazonaws.com/movies/spider-man-no-way-home/spider-man-no-way-home.jpg'

    const options = {
        ...videoJsOptions,
        sources: [
            {
                src: src || testSrc,
                type: 'video/mp4'
            }
        ],
        poster: testPoster
    }
    return (
        <div className={'w-[1600px] h-[900px] my-0 mx-auto'}>
            this is a test player.
            <VideoPlayer ref={ref} options={options} />
        </div>
    )
}

export default TestPlayer
