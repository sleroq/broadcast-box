import React, { useRef } from "react";
import Modal from "./Modal";

interface Props<T extends string | number> {
	title: string;
	errorTitle?: string;
	message: string;
	errorMessage?: string;
	placeholder?: string;
	children?: React.ReactNode;
	isOpen: boolean;
	onAccept?: (result: string) => void;
	onDeny?: () => void;
	onChange?: (result: string) => void;
	onClose?: () => void;
	initialValue?: T;

	canCloseOnBackgroundClick?: boolean;
}

export default function ModalTextInput<T extends string | number>(
	props: Props<T>,
) {
	const valueRef = useRef<HTMLInputElement>(null);
	if (!props.isOpen) return null;

	const accept = () => props.onAccept?.(valueRef.current!.value);
	return (
		<Modal
			{...props}
			onConfirm={accept}
			onDismiss={() => {
				props.onDeny?.();
				props.onClose?.();
			}}
		>
			<input
				className="field"
				type="text"
				aria-label={props.title}
				ref={valueRef}
				defaultValue={props.initialValue}
				placeholder={props.placeholder}
				onKeyUp={event => { if (event.key === "Enter") accept(); }}
			/>
			{props.children}
		</Modal>
	);
}
