import { parseLinkHeader } from "@web3-storage/parse-link-header";
import type { StreamStatus } from "../../../providers/StatusProvider";
import type { RefObject } from "react";
import type { ChatAdapter } from "../../../hooks/useChatSession";
import { ChatDataChannelAdapter, DATA_CHANNEL_LABEL as CHAT_DATA_CHANNEL_LABEL } from "./chatDataChannel";
import toBase64Utf8 from '../../../utilities/base64';
import { maintainPeer } from "./peerReconnect";

const REACTION_DATA_CHANNEL_LABEL = "bb-data-v1";

export interface CurrentLayersMessage {
	id: string,
	audioLayerCurrent: string
	audioTimestamp: number
	audioPacketsWritten: number
	audioSequenceNumber: number

	videoLayerCurrent: string
	videoTimestamp: number
	videoPacketsWritten: number
	videoSequenceNumber: number
}

interface LayerEncoding {
	encodingId: string
}

interface LayersMessageTrack {
	layers: LayerEncoding[]
}

interface LayersMessagePayload {
	[mediaId: string]: LayersMessageTrack | undefined
}

export interface SetupPeerConnectionProps {
	streamKey: string,
	receiveMedia?: boolean,
	signal?: AbortSignal,
	videoRef: RefObject<HTMLVideoElement | null>,
	layerEndpointRef: RefObject<string>,

	onReconnecting: () => void,
	onStreamStatus: (status: StreamStatus) => void,
	onLayerStatus: (layers: CurrentLayersMessage) => void,
	onAudioLayerChange: (layers: string[]) => void,
	onVideoLayerChange: (layers: string[]) => void,
	onLayerEndpointChange?: (endpoint: string) => void,
	onDataChannelsChange?: (channels: PeerConnectionDataChannels, active: boolean) => void,
}

export interface PeerConnectionDataChannels {
	chatAdapter: ChatAdapter,
	reactionDataChannel: RTCDataChannel,
}

export function startPeerSession(props: SetupPeerConnectionProps): () => void {
	return maintainPeer(
		(peer, signal, restart) => setupPeer(props, peer, signal, restart),
		props.onReconnecting,
		props.signal,
	)
}

async function setupPeer(props: SetupPeerConnectionProps, peer: RTCPeerConnection, signal: AbortSignal, restart: () => void) {
	const { streamKey, receiveMedia = true, videoRef, layerEndpointRef, onDataChannelsChange } = props
	const video = receiveMedia ? videoRef.current : null
	if (receiveMedia && !video) throw new Error('PeerConnection.VideoRef is null')

	if (video) {
		const stream = new MediaStream()
		peer.addEventListener('track', ({ track }) => {
			stream.addTrack(track)
			video.srcObject = stream
			track.addEventListener('ended', () => stream.removeTrack(track), { signal })
		}, { signal })
		signal.addEventListener('abort', () => {
			stream.getTracks().forEach(track => track.stop())
			if (video.srcObject === stream) video.srcObject = null
		}, { once: true })
	}

	const chatAdapter = new ChatDataChannelAdapter()
	const chat = peer.createDataChannel(CHAT_DATA_CHANNEL_LABEL)
	const reactionDataChannel = peer.createDataChannel(REACTION_DATA_CHANNEL_LABEL)
	const channels = { chatAdapter, reactionDataChannel }
	chatAdapter.attachChannel(chat)
	signal.addEventListener('abort', () => {
		chatAdapter.detachChannel()
		onDataChannelsChange?.(channels, false)
	}, { once: true })
	// Publish before negotiation so chat history and early messages have listeners.
	onDataChannelsChange?.(channels, true)
	signal.throwIfAborted()

	const direction = receiveMedia ? 'recvonly' : 'inactive'
	peer.addTransceiver('audio', { direction })
	peer.addTransceiver('video', { direction })
	const { layer, events } = await negotiateWhep(peer, streamKey, signal)
	signal.throwIfAborted()

	// EventSource retries transient failures independently of the media connection.
	const source = new EventSource(events)
	signal.addEventListener('abort', () => {
		source.close()
		layerEndpointRef.current = ''
	}, { once: true })
	source.addEventListener('streamStart', restart, { signal })
	source.addEventListener('status', event => {
		props.onStreamStatus(JSON.parse(event.data))
	}, { signal })
	source.addEventListener('currentLayers', event => {
		props.onLayerStatus(JSON.parse(event.data))
	}, { signal })
	source.addEventListener('layers', event => {
		const parsed: LayersMessagePayload = JSON.parse(event.data)
		props.onVideoLayerChange(parsed['1']?.layers.map(layer => layer.encodingId) ?? [])
		if (!signal.aborted) props.onAudioLayerChange(parsed['2']?.layers.map(layer => layer.encodingId) ?? [])
	}, { signal })
	layerEndpointRef.current = layer
	props.onLayerEndpointChange?.(layer)
}

async function negotiateWhep(peer: RTCPeerConnection, streamKey: string, signal: AbortSignal) {
	const offer = await peer.createOffer()
	signal.throwIfAborted()
	offer.sdp = offer.sdp?.replace('useinbandfec=1', 'useinbandfec=1;stereo=1')
	await peer.setLocalDescription(offer)
	signal.throwIfAborted()

	const response = await fetch('/api/whep', {
		method: 'POST',
		signal,
		headers: {
			Authorization: `Bearer ${toBase64Utf8(streamKey)}`,
			'Content-Type': 'application/sdp',
		},
		body: offer.sdp,
	})
	signal.throwIfAborted()
	if (!response.ok) throw new Error(`Invalid WHEP response: ${response.status}`)
	const links = parseLinkHeader(response.headers.get('Link'))
	const layer = links?.['urn:ietf:params:whep:ext:core:layer']?.url
	const events = links?.['urn:ietf:params:whep:ext:core:server-sent-events']?.url
	if (!layer || !events) throw new Error('Missing WHEP links')

	const answer = await response.text()
	signal.throwIfAborted()
	await peer.setRemoteDescription({ sdp: answer, type: 'answer' })
	return { layer, events }
}
