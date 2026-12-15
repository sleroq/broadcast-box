
interface ErrorMessagePanelProps {
	title: string;
	message: string;
	className?: string;
}

export default function ErrorMessagePanel(props: ErrorMessagePanelProps) {
	const extraClassName = props.className ?? "";

	return (
		<div role="alert" className={`mt-4 w-full max-w-md mx-auto rounded-xl bg-red-700/10 p-4 wrap-anywhere ${extraClassName}`.trim()}>
			<div className="flex items-center space-x-3 ">
				<svg
					className="size-6 shrink-0 text-red-500"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<h2 className="text-lg font-semibold">
					{props.title}
				</h2>
			</div>
			<p className="mt-2 text-sm">{props.message}</p>
		</div>
	);
}
