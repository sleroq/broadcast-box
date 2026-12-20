package chatdc

import (
	"encoding/json"
	"log/slog"
	"strings"
	"sync"

	"github.com/glimesh/broadcast-box/internal/chat"
	"github.com/pion/webrtc/v4"
)

type Handler struct {
	manager *chat.Manager
}

func NewHandler(cm *chat.Manager) *Handler {
	return &Handler{manager: cm}
}

const DataChannelLabel = "bb-chat-v1"

const (
	inboundTypeSend = "chat.send"

	outboundTypeConnected = "chat.connected"
	outboundTypeHistory   = "chat.history"
	outboundTypeMessage   = "chat.message"
	outboundTypeAck       = "chat.ack"
	outboundTypeError     = "chat.error"
)

type inboundMessage struct {
	Type          string `json:"type"`
	ClientMessage string `json:"clientMsgId,omitempty"`
	Text          string `json:"text,omitempty"`
	DisplayName   string `json:"displayName,omitempty"`
}

type outboundMessage struct {
	Type          string       `json:"type"`
	ClientMessage string       `json:"clientMsgId,omitempty"`
	Error         string       `json:"error,omitempty"`
	EventID       uint64       `json:"eventId,omitempty"`
	Message       chat.Message `json:"message,omitzero"`
	Events        []chat.Event `json:"events,omitempty"`
}

// A retained room can exceed the WebRTC message limit. Allow for JSON
// escaping (up to six bytes per byte) and the fixed event fields.
func sendHistory(events []chat.Event, send func(outboundMessage) bool) bool {
	const budget = 60 * 1024
	start, size := 0, 0
	for i, ev := range events {
		maxBytes := 256 + 6*(len(ev.Message.Text)+len(ev.Message.DisplayName))
		if size+maxBytes > budget {
			if !send(outboundMessage{Type: outboundTypeHistory, Events: events[start:i]}) {
				return false
			}
			start, size = i, 0
		}
		size += maxBytes
	}
	return start == len(events) || send(outboundMessage{Type: outboundTypeHistory, Events: events[start:]})
}

func (h *Handler) Bind(streamKey string, peerID string, dataChannel *webrtc.DataChannel) {
	if dataChannel.Label() != DataChannelLabel {
		return
	}

	if h.manager == nil {
		slog.Info("ChatDC.Bind: chat manager not configured")
		return
	}

	var (
		closeSubscription func()
		closeLock         sync.Mutex
		writeLock         sync.Mutex
	)
	closeSubscription = func() {}

	runCloseSubscription := func() {
		closeLock.Lock()
		defer closeLock.Unlock()
		closeSubscription()
	}

	send := func(payload outboundMessage) bool {
		data, err := json.Marshal(payload)
		if err != nil {
			slog.Error("ChatDC.Bind: marshal error", "err", err)
			return false
		}

		writeLock.Lock()
		defer writeLock.Unlock()

		if err := dataChannel.SendText(string(data)); err != nil {
			slog.Error("ChatDC.Bind: send error", "err", err)
			return false
		}

		return true
	}

	dataChannel.OnOpen(func() {
		slog.Info("ChatDC.Bind: open", "streamKey", streamKey, "peerID", peerID)

		ch, unsubscribe, history, err := h.manager.SubscribeStream(streamKey, 0)
		if err != nil {
			_ = send(outboundMessage{Type: outboundTypeError, Error: err.Error()})
			return
		}

		closeLock.Lock()
		closeSubscription = sync.OnceFunc(unsubscribe)
		closeLock.Unlock()
		if !send(outboundMessage{Type: outboundTypeConnected}) {
			runCloseSubscription()
			return
		}

		if !sendHistory(history, send) {
			runCloseSubscription()
			return
		}

		go func() {
			for event := range ch {
				switch event.Type {
				case chat.EventTypeMessage:
					if !send(outboundMessage{Type: outboundTypeMessage, EventID: event.ID, Message: event.Message}) {
						runCloseSubscription()
						return
					}
				}
			}
		}()
	})

	dataChannel.OnMessage(func(msg webrtc.DataChannelMessage) {
		var inbound inboundMessage
		if err := json.Unmarshal(msg.Data, &inbound); err != nil {
			_ = send(outboundMessage{Type: outboundTypeError, Error: "invalid payload"})
			return
		}

		switch inbound.Type {
		case inboundTypeSend:
			text := strings.TrimSpace(inbound.Text)
			displayName := strings.TrimSpace(inbound.DisplayName)

			if len(text) < 1 || len(text) > 2000 {
				_ = send(outboundMessage{Type: outboundTypeError, Error: "invalid message length", ClientMessage: inbound.ClientMessage})
				return
			}

			if len(displayName) < 1 || len(displayName) > 80 {
				_ = send(outboundMessage{Type: outboundTypeError, Error: "invalid display name length", ClientMessage: inbound.ClientMessage})
				return
			}

			if err := h.manager.SendToStream(streamKey, text, displayName); err != nil {
				_ = send(outboundMessage{Type: outboundTypeError, Error: err.Error(), ClientMessage: inbound.ClientMessage})
				return
			}

			_ = send(outboundMessage{Type: outboundTypeAck, ClientMessage: inbound.ClientMessage})
		default:
			_ = send(outboundMessage{Type: outboundTypeError, Error: "unsupported message type"})
		}
	})

	dataChannel.OnClose(func() {
		slog.Info("ChatDC.Bind: closed", "streamKey", streamKey, "peerID", peerID)
		runCloseSubscription()
	})

	dataChannel.OnError(func(err error) {
		slog.Error("ChatDC.Bind: error", "streamKey", streamKey, "peerID", peerID, "err", err)
		runCloseSubscription()
	})
}
