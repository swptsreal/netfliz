import { useRef, useState } from 'react'

const ProgressBar = ({ currentTime, duration, onSeek, buffered }) => {
    const [isDragging, setIsDragging] = useState(false)
    const [hoverTime, setHoverTime] = useState(null)
    const progressRef = useRef(null)

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const handleMouseMove = (e) => {
        if (!progressRef.current) return
        const rect = progressRef.current.getBoundingClientRect()
        const percent = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
        )
        setHoverTime(percent * duration)
    }

    const handleClick = (e) => {
        if (!progressRef.current) return
        const rect = progressRef.current.getBoundingClientRect()
        const percent = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
        )
        onSeek(percent * duration)
    }

    const progress = duration ? (currentTime / duration) * 100 : 0
    const bufferedPercent = buffered ? (buffered / duration) * 100 : 0

    return (
        <div className="relative group px-4 py-2">
            <div
                ref={progressRef}
                className="relative h-1 bg-white/20 rounded-full cursor-pointer group-hover:h-1.5 transition-all"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setHoverTime(null)}
                onClick={handleClick}
            >
                {/* Buffered */}
                <div
                    className="absolute top-0 left-0 h-full bg-white/30 rounded-full transition-all"
                    style={{ width: `${bufferedPercent}%` }}
                />

                {/* Progress */}
                <div
                    className="absolute top-0 left-0 h-full bg-red-500 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                />

                {/* Handle */}
                <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                        left: `${progress}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                />

                {/* Hover time tooltip */}
                {hoverTime !== null && (
                    <div
                        className="absolute bottom-full mb-2 px-2 py-1 bg-black/90 text-white text-xs rounded whitespace-nowrap"
                        style={{
                            left: `${(hoverTime / duration) * 100}%`,
                            transform: 'translateX(-50%)'
                        }}
                    >
                        {formatTime(hoverTime)}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ProgressBar
