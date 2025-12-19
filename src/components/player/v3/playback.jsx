import { useState } from 'react'
import { CheckIcon } from './icon'

const PlaybackSpeed = ({ currentSpeed, onChange }) => {
    const [isOpen, setIsOpen] = useState(false)
    const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="px-3 py-1.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 rounded-lg transition-all backdrop-blur-sm"
            >
                {currentSpeed}x
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute bottom-full right-0 mb-2 bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden z-20 min-w-[100px]">
                        <div className="py-2">
                            {speeds.map((speed) => (
                                <button
                                    key={speed}
                                    onClick={() => {
                                        onChange(speed)
                                        setIsOpen(false)
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${
                                        currentSpeed === speed
                                            ? 'text-red-400'
                                            : 'text-white'
                                    }`}
                                >
                                    <span>{speed}x</span>
                                    {currentSpeed === speed && (
                                        <div className="w-4 h-4">
                                            <CheckIcon />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

export default PlaybackSpeed
