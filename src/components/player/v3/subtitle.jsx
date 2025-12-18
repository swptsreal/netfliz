import { CheckIcon, SubtitleIcon } from './icon'
import { useState } from 'react'

const SubtitleSelector = ({ subtitles, currentSubtitle, onChange }) => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all backdrop-blur-sm"
            >
                <div className="w-5 h-5">
                    <SubtitleIcon />
                </div>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute bottom-full right-0 mb-2 bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden z-20 min-w-[140px]">
                        <div className="py-2">
                            <button
                                onClick={() => {
                                    onChange(null)
                                    setIsOpen(false)
                                }}
                                className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${
                                    currentSubtitle === null
                                        ? 'text-red-400'
                                        : 'text-white'
                                }`}
                            >
                                <span>Off</span>
                                {currentSubtitle === null && (
                                    <div className="w-4 h-4">
                                        <CheckIcon />
                                    </div>
                                )}
                            </button>
                            {subtitles.map((sub, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        onChange(i)
                                        setIsOpen(false)
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${
                                        currentSubtitle === i
                                            ? 'text-red-400'
                                            : 'text-white'
                                    }`}
                                >
                                    <span>{sub.label}</span>
                                    {currentSubtitle === i && (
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

export default SubtitleSelector
