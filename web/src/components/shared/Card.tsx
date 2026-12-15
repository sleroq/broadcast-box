import React from "react";

interface Props {
	title?: string;
	subTitle?: string;
	children?: React.ReactNode;
	classNames?: string;
}

export default function Card(props: Props) {
	return (
		<section className={`flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 ${props.classNames ?? ""}`}>
			{props.title && <h2 className="text-xl font-semibold">{props.title}</h2>}
			{props.subTitle && <p className="text-muted">{props.subTitle}</p>}
			{props.children}
		</section>
	);
}
