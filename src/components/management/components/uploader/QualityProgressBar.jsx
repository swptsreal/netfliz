import React from 'react'

const QualityProgressBar = ({ quality }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-green-500'
            case 'FAILED':
                return 'bg-red-500'
            case 'ENCODING':
                return 'bg-blue-500'
            case 'UPLOADING':
                return 'bg-purple-500'
            default:
                return 'bg-gray-600'
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED':
                return '✓'
            case 'FAILED':
                return '✗'
            case 'ENCODING':
                return '⚙️'
            case 'UPLOADING':
                return '☁️'
            case 'PENDING':
                return '⏳'
            default:
                return '○'
        }
    }

    return (
        <div className="bg-gray-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-lg">
                        {getStatusIcon(quality?.status)}
                    </span>
                    <span className="text-white font-semibold">
                        {quality?.quality}
                    </span>
                    <span className="text-gray-400 text-xs">
                        - {quality?.currentOperation}
                    </span>
                </div>
                <span className="text-white font-mono text-sm">
                    {quality?.progress}%
                </span>
            </div>

            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                    className={`h-full ${getStatusColor(quality?.status)} transition-all duration-300`}
                    style={{ width: `${quality?.progress}%` }}
                />
            </div>

            {/* Upload Progress Details */}
            {quality?.uploadedBytes > 0 && quality?.totalBytes > 0 && (
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                    <span>
                        {(quality?.uploadedBytes / (1024 * 1024)).toFixed(1)} MB
                        /{(quality?.totalBytes / (1024 * 1024)).toFixed(1)} MB
                    </span>
                    {quality?.segmentsTotal > 0 && (
                        <span>
                            {quality?.segmentsCompleted} /{' '}
                            {quality?.segmentsTotal} segments
                        </span>
                    )}
                </div>
            )}
        </div>
    )
}

export default QualityProgressBar
