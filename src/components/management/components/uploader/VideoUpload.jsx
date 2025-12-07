import React, { useState } from 'react'
import { getLocalJwtToken } from '../../../../utils/authUtils'
import UploadProgress from './UploadProgress'
import { BASE_ENCODER } from '../../../../config/Url'

const VideoUpload = () => {
    const [movieId, setMovieId] = useState('')
    const [objectType, setObjectType] = useState('')
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [uploadedMovieId, setUploadedMovieId] = useState(null)

    const handleFileSelect = (e) => {
        setFile(e.target.files[0])
    }

    const handleUpload = async () => {
        if (!file || !movieId) {
            alert('Please select a file and enter movie ID')
            return
        }

        setUploading(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('objectId', movieId)
        formData.append('objectType', objectType)

        try {
            const response = await fetch(
                `${BASE_ENCODER}/api/v1/videos/upload`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: getLocalJwtToken()
                    },
                    body: formData
                }
            )

            if (response.ok) {
                const { success, data } = await response.json()
                if (success) {
                    setUploadedMovieId(data.movieId)
                }
            } else {
                setUploading(false)
            }
        } catch (error) {
            console.error('Upload error:', error)
            setUploading(false)
        }
    }

    const handleComplete = (progress) => {
        console.log('Processing completed:', progress)
        setUploading(false)
    }

    const handleError = (error, progress) => {
        console.error('Processing error:', error)
        setUploading(false)
    }

    return (
        <div className="min-h-screen bg-gray-950 p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold text-white mb-6">
                    🎬 Video Upload & Processing
                </h1>

                {/* Upload Form */}
                {!uploading && !uploadedMovieId && (
                    <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                        <h2 className="text-xl font-semibold text-white mb-4">
                            Upload Video
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Movie ID
                                </label>
                                <input
                                    type="text"
                                    value={movieId}
                                    onChange={(e) => setMovieId(e.target.value)}
                                    placeholder="e.g., movie123"
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Movie Type
                                </label>
                                <input
                                    type="text"
                                    value={objectType}
                                    onChange={(e) =>
                                        setObjectType(e.target.value)
                                    }
                                    placeholder="e.g., 1,2,3"
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Video File
                                </label>
                                <input
                                    type="file"
                                    accept="video/*"
                                    onChange={handleFileSelect}
                                    className="w-full text-white"
                                />
                            </div>

                            <button
                                onClick={handleUpload}
                                disabled={!file || !movieId}
                                className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold rounded-lg transition"
                            >
                                Start Upload & Processing
                            </button>
                        </div>
                    </div>
                )}

                {/* Progress Display */}
                {uploadedMovieId && (
                    <UploadProgress
                        movieId={uploadedMovieId}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                )}
            </div>
        </div>
    )
}

export default VideoUpload
