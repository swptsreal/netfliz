import React, { useEffect, useState } from 'react'

const GlobalLoading = ({ spinning }) => {
    const [fadeOut, setFadeOut] = useState(false)

    useEffect(() => {
        if (!spinning) {
            const timer = setTimeout(() => {
                setFadeOut(true)
            }, 1000)
            return () => clearTimeout(timer)
        }
    }, [spinning])

    return (
        <div
            className={`global-loading ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
        >
            <div className="text-center">
                <div className="global-loading-logo">
                    <svg
                        width="120"
                        height="120"
                        viewBox="0 0 120 120"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="mx-auto"
                    >
                        <rect width="120" height="120" rx="8" fill="#E50914" />
                        <text
                            x="50%"
                            y="50%"
                            dominantBaseline="middle"
                            textAnchor="middle"
                            fill="white"
                            fontSize="72"
                            fontWeight="bold"
                            fontFamily="Arial, sans-serif"
                        >
                            N
                        </text>
                    </svg>
                </div>

                <div className="global-loading-spinner">
                    <div className="in"></div>
                    <div className="out"></div>
                </div>
                <p className="global-loading-text">LOADING</p>
            </div>
        </div>
    )
}

export default GlobalLoading
