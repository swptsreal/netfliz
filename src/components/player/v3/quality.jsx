import { useState } from 'react'
import { CheckIcon } from './icon'

const QualitySelector = ({ qualities, currentQuality, onChange }) => {
    const [isOpen, setIsOpen] = useState(false)

    if (qualities.length === 0) return null

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="px-3 py-1.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 rounded-lg transition-all backdrop-blur-sm"
            >
                {currentQuality}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute bottom-full right-0 mb-2 bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden z-20 min-w-[120px]">
                        <div className="py-2">
                            <button
                                onClick={() => {
                                    onChange(-1)
                                    setIsOpen(false)
                                }}
                                className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${
                                    currentQuality === 'Auto'
                                        ? 'text-red-400'
                                        : 'text-white'
                                }`}
                            >
                                <span>Auto</span>
                                {currentQuality === 'Auto' && (
                                    <div className="w-4 h-4">
                                        <CheckIcon />
                                    </div>
                                )}
                            </button>
                            {qualities.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        onChange(i)
                                        setIsOpen(false)
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${
                                        currentQuality === `${q.height}p`
                                            ? 'text-red-400'
                                            : 'text-white'
                                    }`}
                                >
                                    <span>{q.height}p</span>
                                    {currentQuality === `${q.height}p` && (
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

export default QualitySelector
