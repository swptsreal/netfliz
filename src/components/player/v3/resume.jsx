const ResumePopup = ({
    savedTime,
    duration,
    onResume,
    onStartOver,
    onClose
}) => {
    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const progress = (savedTime / duration) * 100

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4 border border-gray-700/50 animate-scaleIn">
                <div className="mb-4">
                    <h3 className="text-xl font-bold text-white mb-2">
                        Continue Watching?
                    </h3>
                    <p className="text-gray-400 text-sm">
                        You were at{' '}
                        <span className="text-red-400 font-semibold">
                            {formatTime(savedTime)}
                        </span>{' '}
                        of {formatTime(duration)}
                    </p>
                </div>

                {/* Progress indicator */}
                <div className="mb-6">
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onStartOver}
                        className="flex-1 px-4 py-3 bg-gray-700/50 hover:bg-gray-700 text-white rounded-xl transition-all font-medium"
                    >
                        Start Over
                    </button>
                    <button
                        onClick={onResume}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl transition-all font-medium shadow-lg shadow-red-500/30"
                    >
                        Resume
                    </button>
                </div>

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5"
                    >
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                    </svg>
                </button>
            </div>
        </div>
    )
}

export default ResumePopup
