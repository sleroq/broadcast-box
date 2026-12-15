import {
	FormEvent,
	memo,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	ChatBubbleLeftRightIcon,
	HeartIcon,
	PencilIcon,
	CheckIcon,
	PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import {
	ChatAdapter,
	ChatStatus,
	Message,
	useChatSession,
} from "../../../hooks/useChatSession";
import { CinemaModeContext } from "../../../providers/CinemaModeProvider";
import { LocaleContext } from "../../../providers/LocaleProvider";

const encoder = new TextEncoder();

type ChatVariant = "sidebar" | "compact-below" | "below";

interface ChatPanelProps {
	streamKey: string;
	variant: ChatVariant;
	isOpen: boolean;
	adapter?: ChatAdapter;
	displayName: string;
	onReaction?: () => void;
	onDisplayNameChange(name: string): void;
}

const getNameColor = (displayName: string) => {
	let hash = 0;
	for (let i = 0; i < displayName.length; i += 1) {
		hash = displayName.charCodeAt(i) + ((hash << 5) - hash);
	}

	return `light-dark(hsl(${Math.abs(hash) % 360} 70% 30%), hsl(${Math.abs(hash) % 360} 75% 75%))`;
};

const ChatMessage = memo(function ChatMessage(props: { message: Message }) {
	const { message } = props;
	const timestamp = new Date(message.ts).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});

	return (
		<div className="py-1.5">
			<div className="flex items-center gap-2 text-xs">
				<span
					className="max-w-56 truncate font-bold"
					style={{ color: getNameColor(message.displayName) }}
				>
					{message.displayName}
				</span>
				<span className="text-muted tabular-nums">{timestamp}</span>
			</div>
			<p className="mt-0.5 wrap-anywhere text-sm">{message.text}</p>
		</div>
	);
});

interface ChatComposerProps {
	status: ChatStatus;
	isSending: boolean;
	displayName: string;
	onDisplayNameChange(name: string): void;
	onReaction?: () => void;
	onSend(text: string): Promise<boolean>;
}

const ChatComposer = memo(function ChatComposer(props: ChatComposerProps) {
	const { status, isSending, displayName, onDisplayNameChange, onReaction, onSend } = props;
	const { locale: { chat: locale } } = useContext(LocaleContext);
	const [text, setText] = useState("");
	const [draft, setDraft] = useState<string>();
	const messageInput = useRef<HTMLInputElement>(null);
	const nameInput = useRef<HTMLInputElement>(null);
	const editing = draft !== undefined;
	useEffect(() => {
		if (!editing) return;
		function dismissOutside(event: PointerEvent) {
			if (event.target instanceof Node && !nameInput.current?.form?.contains(event.target)) {
				setDraft(undefined);
			}
		}
		document.addEventListener("pointerdown", dismissOutside, true);
		return () => document.removeEventListener("pointerdown", dismissOutside, true);
	}, [editing]);

	const name = draft?.trim() ?? "";
	// The chat protocol limits UTF-8 bytes, not JS characters.
	const tooLong = encoder.encode(name).length > 80;
	const messageLength = encoder.encode(text.trim()).length;
	const editLabel = displayName ? locale.button_change_display_name_title : locale.choose_name;

	function finishEditing() {
		setDraft(undefined);
		messageInput.current?.focus();
	}

	function saveName(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!name || tooLong) return;
		onDisplayNameChange(name);
		finishEditing();
	}

	const canSend =
		messageLength > 0 && messageLength <= 2000 && !isSending && status === "connected";

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!canSend) return;
		if (!displayName || editing) {
			setDraft(draft ?? "");
			nameInput.current?.focus();
			return;
		}

		const sent = await onSend(text);
		if (sent) {
			setText("");
		}
	};

	return (
		<div className="chat-composer shrink-0 p-3 pt-0">
			{!editing ? (
				<button type="button" title={displayName || editLabel} aria-label={displayName ? editLabel + ': ' + displayName : editLabel}
					className="mb-1 flex min-h-8 max-w-full items-center gap-1.5 rounded-lg px-2 text-xs text-muted hover:bg-input hover:text-foreground"
					onClick={() => setDraft(displayName)}>
					{displayName ? <>
						<span className="shrink-0">{locale.as_user}</span>
						<span className="truncate font-semibold" style={{ color: getNameColor(displayName) }}>{displayName}</span>
					</> : <span className="font-medium text-accent">{locale.choose_name}</span>}
					<PencilIcon className="size-3.5 shrink-0" />
				</button>
			) : (
				<form className="mb-2" onSubmit={saveName}
					onBlur={event => {
						if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setDraft(undefined);
					}}
					onKeyDown={event => {
						if (event.key === 'Escape') finishEditing();
					}}>
					<div className="flex items-center gap-1 rounded-xl bg-input p-1">
						<input ref={nameInput} autoFocus type="text" autoComplete="nickname" value={draft}
							onChange={event => setDraft(event.target.value)}
							aria-label={locale.display_name_title} aria-invalid={tooLong} placeholder={locale.display_name_placeholder}
							className="h-10 min-w-0 flex-1 rounded-lg px-2 text-sm placeholder:text-muted" />
						<button type="submit" disabled={!name || tooLong} title={locale.save_name} aria-label={locale.save_name}
							className="grid size-10 place-items-center rounded-lg bg-brand text-on-brand enabled:hover:bg-brand-hover disabled:opacity-40"><CheckIcon className="size-5" /></button>
					</div>
					{tooLong && <p role="alert" className="mt-1 px-2 text-xs text-accent">{locale.name_too_long}</p>}
				</form>
			)}
			<form onSubmit={submit}>
				<div className="flex items-center rounded-xl bg-input p-1">
					<button
						type="button"
						onClick={onReaction}
						disabled={!onReaction}
						className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg disabled:opacity-50 text-accent hover:bg-foreground/10"
						aria-label={locale.button_reaction_title}
						title={locale.button_reaction_title}
					>
						<HeartIcon className="h-5 w-5" />
					</button>

					<input
						type="text"
						ref={messageInput}
						value={text}
						aria-invalid={messageLength > 2000}
						maxLength={2000}
						onChange={(event) => setText(event.target.value)}
						placeholder={locale.placeholder_input}
						aria-label={locale.placeholder_input}
						className="h-10 min-w-0 flex-1 rounded-lg px-1 text-sm placeholder:text-muted"
					/>

					<button
						type="submit"
						disabled={!canSend}
						className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg disabled:opacity-50 bg-brand text-on-brand enabled:hover:bg-brand-hover disabled:bg-transparent disabled:text-muted"
						aria-label={locale.button_send_title}
						title={locale.button_send_title}
					>
						<PaperAirplaneIcon className="h-5 w-5" />
					</button>
				</div>

				{messageLength > 1800 && (
					<div className="mt-1 text-right text-xs text-muted tabular-nums">
						{messageLength}/2000
					</div>
				)}
			</form>
		</div>
	);
});

const statusColorClass = (status: ChatStatus) => {
	if (status === "connected") {
		return "bg-green-500";
	}

	if (status === "connecting") {
		return "motion-safe:animate-pulse bg-yellow-400";
	}

	return "bg-red-500";
};

const getLocalizedStatus = (status: ChatStatus, locale: { status_connecting: string; status_connected: string; status_error: string; status_disconnected: string }) => {
	switch (status) {
		case "connecting":
			return locale.status_connecting;
		case "connected":
			return locale.status_connected;
		case "error":
			return locale.status_error;
		case "disconnected":
			return locale.status_disconnected;
		default:
			return status;
	}
};

const ChatPanel = (props: ChatPanelProps) => {
	const { streamKey, variant, isOpen, adapter, displayName, onReaction, onDisplayNameChange } = props;
	const { locale } = useContext(LocaleContext);
	const { cinemaMode } = useContext(CinemaModeContext);
	const { messages, status, error, sendMessage } = useChatSession(
		streamKey,
		adapter,
		locale.chat.error_failed_to_connect,
	);

	const [isSending, setIsSending] = useState(false);
	const [sendError, setSendError] = useState<string | null>(null);

	const messageListRef = useRef<HTMLDivElement>(null);
	const shouldStickToBottomRef = useRef(true);
	const firstBatchRef = useRef(true);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const node = messageListRef.current;
		if (!node) {
			return;
		}

		if (firstBatchRef.current || shouldStickToBottomRef.current) {
			node.scrollTop = node.scrollHeight;
			firstBatchRef.current = false;
		}
	}, [isOpen, messages]);

	useEffect(() => {
		firstBatchRef.current = true;
		shouldStickToBottomRef.current = true;
	}, [streamKey]);

	const onMessageListScroll = () => {
		const node = messageListRef.current;
		if (!node) {
			return;
		}

		const distanceToBottom =
			node.scrollHeight - node.scrollTop - node.clientHeight;
		shouldStickToBottomRef.current = distanceToBottom <= 100;
	};

	const onSend = useCallback(
		async (text: string) => {
			setIsSending(true);
			setSendError(null);

			try {
				await sendMessage(text.trim(), displayName, locale.chat.error_not_connected);
				return true;
			} catch (nextError) {
				const message =
					nextError instanceof Error
						? nextError.message
						: locale.chat.error_failed_to_send;
				setSendError(message);
				return false;
			} finally {
				setIsSending(false);
			}
		},
		[displayName, sendMessage, locale.chat.error_failed_to_send, locale.chat.error_not_connected],
	);

	const height = variant === 'compact-below' ? 'h-80' : 'h-96';
	const size = variant === 'sidebar' ? 'w-80' : height;

	return (
		<div className={`${isOpen ? 'flex' : 'hidden'} ${size} min-h-0 flex-col shrink-0 overflow-hidden bg-surface text-foreground ${cinemaMode ? '' : 'rounded-2xl'}`}>
			<div className="flex items-center justify-between px-4 py-4">
				<div className="flex items-center gap-2 text-sm font-semibold">
					<ChatBubbleLeftRightIcon className="size-5 text-accent" />
					<span>{locale.chat.title}</span>
				</div>

				<div className="flex items-center gap-2 text-xs text-muted">
					<span
						className={`inline-flex size-2 rounded-full ${statusColorClass(status)}`}
					/>
					<span className="capitalize">{getLocalizedStatus(status, locale.chat)}</span>
				</div>
			</div>

			<div
				ref={messageListRef}
				onScroll={onMessageListScroll}
				role="log" aria-label={locale.chat.title}
				className="min-h-0 flex-1 overflow-y-auto px-4 py-2"
			>
				{(error || sendError) && (
					<div role="alert" className="mb-2 rounded-lg bg-red-500/10 p-2 text-sm">{error || sendError}</div>
				)}
				{!error && messages.length === 0 && status === "connected" && (
					<div className="grid h-full place-items-center text-center text-sm text-muted">{locale.chat.no_messages_yet}</div>
				)}

				<div className="space-y-0">
					{messages.map((message) => (
						<ChatMessage key={message.id} message={message} />
					))}
				</div>
			</div>

			<ChatComposer
				status={status}
				isSending={isSending}
				displayName={displayName}
				onDisplayNameChange={onDisplayNameChange}
				onReaction={onReaction}
				onSend={onSend}
			/>
		</div>
	);
};

export default ChatPanel;
