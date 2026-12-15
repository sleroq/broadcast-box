import React from "react";
import Modal from "./Modal";

interface Props {
	title: string;
	errorTitle?: string;
	message: string;
	errorMessage?: string;
	children?: React.ReactNode;
	isOpen: boolean;
	onAccept?: () => void;
	onDeny?: () => void;
	onChange?: () => void;

	canCloseOnBackgroundClick?: boolean;
}

export default function ModalMessageBox(props: Props) {
	if (!props.isOpen) return null;
	return (
		<Modal
			{...props}
			onDismiss={() => props.onDeny?.()}
			onConfirm={props.onAccept}
			confirmLabel={props.title}
		/>
	);
}
