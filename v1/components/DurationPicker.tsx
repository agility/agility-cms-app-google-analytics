import { Dropdown, IItemProp } from "@agility/plenum-ui"
import { CHART_DURATIONS } from "@/constants"

interface Props {
	onChange: (duration: string) => void
	currentDuration: string
}

function getDurationLabel(duration: string) {
	switch (duration) {
		case CHART_DURATIONS["7daysAgo"]:
			return "7 days ago"
		case CHART_DURATIONS["30daysAgo"]:
			return "1 month ago"
		case CHART_DURATIONS["365daysAgo"]:
			return "1 year ago"
		default:
			return "7 days ago"
	}
}

export default function DurationPicker({ onChange, currentDuration }: Props) {
	const durations: IItemProp[][] = [
		[{ key: "7", label: "7 days ago", onClick: () => onChange(CHART_DURATIONS["7daysAgo"]) }],
		[{ key: "30", label: "1 month ago", onClick: () => onChange(CHART_DURATIONS["30daysAgo"]) }],
		[{ key: "365", label: "1 year ago", onClick: () => onChange(CHART_DURATIONS["365daysAgo"]) }]
	]
	//lang selection
	return (
			<Dropdown
				id="ga-duration"
				itemsClassname="!w-auto"
				label={getDurationLabel(currentDuration)}
				items={durations}
			/>
	)
}
