import React from "react"

interface IGoogleAnalyticsPanel {
	title?: string
	dataDisplay?: string
	isSelected?: boolean
	setSelected: (value: boolean) => void
	/** The metric's colour, from chartColours (it used to come from the title, which never matched). */
	color: string
}

const GoogleAnalyticsPanel: React.FC<IGoogleAnalyticsPanel> = ({ title, dataDisplay, isSelected, setSelected, color }) => {
	const [isHovering, setIsHovering] = React.useState(false)

	const handleMouseEnter = () => {
		setIsHovering(true)
	}

	const handleMouseLeave = () => {
		setIsHovering(false)
	}

	const hoverIndicator = () => {
		if (isSelected) {
			return (
				<div
					style={{ backgroundColor: color }}
					className="h-1 w-full transition duration-300 ease-in-out"
				/>
			)
		}
		if (isHovering) {
			return <div className="h-1 w-full bg-gray-100 transition duration-300 ease-in-out" />
		}
		return <div className="h-1 w-full bg-white transition duration-300 ease-in-out" />
	}

	return (
		<div
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
			onClick={() => setSelected(!isSelected)}
			className="w-64 cursor-pointer bg-white"
		>
			<div className="p-4">
				<h1 className="text-lh text-gray-900">{title}</h1>
				<h1 className="pt-2 text-2xl" style={{ color }}>
					{dataDisplay}
				</h1>
			</div>
			{hoverIndicator()}
		</div>
	)
}

export default GoogleAnalyticsPanel
