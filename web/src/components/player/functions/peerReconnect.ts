const FIRST_RETRY_MS = 500
const MAX_RETRY_MS = 8_000
const STARTUP_MS = 15_000
const DISCONNECTED_MS = 5_000

type Setup = (peer: RTCPeerConnection, signal: AbortSignal, restart: () => void) => Promise<void>

export function maintainPeer(setup: Setup, onReconnecting: () => void, parent?: AbortSignal): () => void {
	let active: AbortController | undefined
	let retry: ReturnType<typeof setTimeout> | undefined
	let delay = FIRST_RETRY_MS
	let stopped = false

	async function connect() {
		if (stopped || active) return
		clearTimeout(retry)
		const attempt = new AbortController()
		active = attempt
		const { signal } = attempt

		function reconnect() {
			if (signal.aborted) return
			attempt.abort()
			active = undefined
			if (stopped) return
			retry = setTimeout(connect, delay)
			delay = Math.min(delay * 2, MAX_RETRY_MS)
			onReconnecting()
		}

		try {
			const peer = new RTCPeerConnection()
			watchConnection(peer, signal, reconnect, () => { delay = FIRST_RETRY_MS })
			await setup(peer, signal, reconnect)
		} catch {
			reconnect()
		}
	}

	function stop() {
		stopped = true
		window.removeEventListener('online', connect)
		parent?.removeEventListener('abort', stop)
		clearTimeout(retry)
		active?.abort()
	}

	if (!parent?.aborted) {
		parent?.addEventListener('abort', stop, { once: true })
		window.addEventListener('online', connect)
		void connect()
	}
	return stop
}

function watchConnection(peer: RTCPeerConnection, signal: AbortSignal, reconnect: () => void, connected: () => void) {
	let deadline = setTimeout(reconnect, STARTUP_MS)
	let disconnected = false
	signal.addEventListener('abort', () => {
		clearTimeout(deadline)
		peer.close()
	}, { once: true })

	function stateChanged() {
		const states = [peer.connectionState, peer.iceConnectionState]
		if (states.includes('failed') || states.includes('closed')) {
			reconnect()
		} else if (states.includes('disconnected')) {
			if (disconnected) return
			disconnected = true
			clearTimeout(deadline)
			deadline = setTimeout(reconnect, DISCONNECTED_MS)
		} else if (peer.connectionState === 'connected') {
			clearTimeout(deadline)
			disconnected = false
			connected()
		}
	}
	peer.addEventListener('connectionstatechange', stateChanged, { signal })
	peer.addEventListener('iceconnectionstatechange', stateChanged, { signal })
}
