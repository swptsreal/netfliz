import { useRef, useState } from 'react'

const VolumeSlider = ({ volume, onChange, isMuted }) => {
    const [isHovered, setIsHovered] = useState(false)
    const sliderRef = useRef(null)

    const handleClick = (e) => {
        if (!sliderRef.current) return
        const rect = sliderRef.current.getBoundingClientRect()
        const percent = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
        )
        onChange(percent)
    }

    return (
        <div
            className="relative flex items-center"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div
                className={`overflow-hidden transition-all duration-300 ${
                    isHovered ? 'w-20 ml-2' : 'w-0'
                }`}
            >
                <div
                    ref={sliderRef}
                    className="h-1 bg-white/20 rounded-full cursor-pointer relative"
                    onClick={handleClick}
                >
                    <div
                        className="absolute top-0 left-0 h-full bg-white rounded-full"
                        style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                    />
                    <div
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg"
                        style={{
                            left: `${isMuted ? 0 : volume * 100}%`,
                            transform: 'translate(-50%, -50%)'
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default VolumeSlider
