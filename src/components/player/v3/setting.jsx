import { useState } from 'react'
import { SettingsIcon } from './icon'

const SettingsMenu = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all backdrop-blur-sm"
            >
                <div className="w-5 h-5">
                    <SettingsIcon />
                </div>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute bottom-full right-0 mb-2 bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl p-4 z-20 min-w-[200px]">
                        <div className="space-y-3">{children}</div>
                    </div>
                </>
            )}
        </div>
    )
}
