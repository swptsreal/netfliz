import React from 'react'

const InfoCard = ({ label, value }) => (
    <div className="bg-gray-700 rounded p-2">
        <div className="text-gray-400 text-xs mb-1">{label}</div>
        <div className="text-white font-mono text-sm font-semibold truncate">
            {value}
        </div>
    </div>
)

export default InfoCard
