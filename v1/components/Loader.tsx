import { default as cn } from "classnames"

interface LoaderProps {
    className?: string
}

export default function Loader({ className }: LoaderProps): JSX.Element {
    return (
        <div
            className={cn(
                // Plenum 2.8.1's Loader look: a primary arc on a track that shows in both modes (--plenum-tint)
                "inline-block animate-spin rounded-full border-[rgb(var(--plenum-tint,0_0_0)/0.2)] border-r-primary-600",
                className ? className : "m-auto h-16 w-16 border-2"
            )}
            role="status"
        ></div>
    )
}