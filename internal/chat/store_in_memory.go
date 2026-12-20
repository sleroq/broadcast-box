package chat

import (
	"errors"
	"fmt"
	"log/slog"
	"slices"
	"sync"
	"time"

	"github.com/google/uuid"
)

type subscriber struct {
	ch chan Event
}

type room struct {
	mu           sync.Mutex
	subscribers  map[string]*subscriber
	history      history
	lastActivity time.Time
}

type InMemoryStore struct {
	mu         sync.RWMutex
	rooms      map[string]*room
	sessions   map[string]*Session
	newHistory func(string) history
}

// The room lock serializes history reads and writes with live delivery.
type history interface {
	events() ([]Event, error)
	appendEvent(Event) (Event, error)
}

type memoryHistory struct {
	limit    int
	messages []Event
}

func (h *memoryHistory) events() ([]Event, error) {
	return slices.Clone(h.messages), nil
}

func (h *memoryHistory) appendEvent(event Event) (Event, error) {
	event.ID = 1
	if n := len(h.messages); n > 0 {
		event.ID = h.messages[n-1].ID + 1
	}
	if len(h.messages) == h.limit {
		h.messages = h.messages[1:]
	}
	h.messages = append(h.messages, event)
	return event, nil
}

func NewInMemoryStore(maxHistory int) *InMemoryStore {
	if maxHistory <= 0 {
		maxHistory = DefaultMaxHistory
	}

	return &InMemoryStore{
		rooms:      make(map[string]*room),
		sessions:   make(map[string]*Session),
		newHistory: func(string) history { return &memoryHistory{limit: maxHistory} },
	}
}

func (s *InMemoryStore) Connect(streamKey string, now time.Time) string {
	s.mu.Lock()
	defer s.mu.Unlock()

	sessionID := uuid.New().String()
	s.sessions[sessionID] = &Session{
		ID:           sessionID,
		StreamKey:    streamKey,
		LastActivity: now,
	}

	s.getOrCreateRoomLocked(streamKey, now)

	return sessionID
}

func (s *InMemoryStore) GetSession(sessionID string, now time.Time) (*Session, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()

	session, ok := s.sessions[sessionID]
	if !ok {
		return nil, false
	}

	session.LastActivity = now
	copy := *session
	return &copy, true
}

func (s *InMemoryStore) TouchSession(sessionID string, now time.Time) bool {
	s.mu.Lock()
	defer s.mu.Unlock()

	session, ok := s.sessions[sessionID]
	if !ok {
		return false
	}

	session.LastActivity = now
	return true
}

func (s *InMemoryStore) Subscribe(sessionID string, lastEventID uint64, now time.Time) (chan Event, func(), []Event, error) {
	s.mu.Lock()
	session, ok := s.sessions[sessionID]
	if !ok {
		s.mu.Unlock()
		return nil, nil, nil, fmt.Errorf("invalid session")
	}

	session.LastActivity = now
	r, ok := s.rooms[session.StreamKey]
	s.mu.Unlock()

	if !ok {
		return nil, nil, nil, fmt.Errorf("room not found")
	}

	return s.subscribeToRoom(r, lastEventID, now)
}

func (s *InMemoryStore) SubscribeStream(streamKey string, lastEventID uint64, now time.Time) (chan Event, func(), []Event, error) {
	s.mu.Lock()
	r := s.getOrCreateRoomLocked(streamKey, now)
	s.mu.Unlock()

	return s.subscribeToRoom(r, lastEventID, now)
}

func (s *InMemoryStore) Send(sessionID string, text string, displayName string, now time.Time) error {
	s.mu.Lock()
	session, ok := s.sessions[sessionID]
	if !ok {
		s.mu.Unlock()
		return fmt.Errorf("invalid session")
	}

	session.LastActivity = now
	streamKey := session.StreamKey
	r, ok := s.rooms[streamKey]
	s.mu.Unlock()

	if !ok {
		return fmt.Errorf("room not found")
	}

	return r.send(text, displayName, now)
}

func (s *InMemoryStore) SendToStream(streamKey string, text string, displayName string, now time.Time) error {
	s.mu.Lock()
	r := s.getOrCreateRoomLocked(streamKey, now)
	s.mu.Unlock()

	return r.send(text, displayName, now)
}

func (s *InMemoryStore) Cleanup(now time.Time, ttl time.Duration) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for id, session := range s.sessions {
		if now.Sub(session.LastActivity) > ttl {
			delete(s.sessions, id)
		}
	}

	for key, r := range s.rooms {
		r.mu.Lock()
		if len(r.subscribers) == 0 && now.Sub(r.lastActivity) > ttl {
			delete(s.rooms, key)
		}
		r.mu.Unlock()
	}
}

func (s *InMemoryStore) subscribeToRoom(r *room, lastEventID uint64, now time.Time) (chan Event, func(), []Event, error) {
	r.mu.Lock()
	defer r.mu.Unlock()

	history, err := r.history.events()
	if err != nil {
		slog.Error("Read chat history", "err", err)
		return nil, nil, nil, errors.New("chat history unavailable")
	}
	for len(history) > 0 && history[0].ID <= lastEventID {
		history = history[1:]
	}
	r.lastActivity = now
	subID := uuid.New().String()
	ch := make(chan Event, 100)
	r.subscribers[subID] = &subscriber{ch: ch}

	cleanup := func() {
		r.mu.Lock()
		defer r.mu.Unlock()

		sub, ok := r.subscribers[subID]
		if !ok {
			return
		}

		delete(r.subscribers, subID)
		close(sub.ch)
	}

	return ch, cleanup, history, nil
}

func (r *room) send(text string, displayName string, now time.Time) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	r.lastActivity = now
	event := Event{
		Type: EventTypeMessage,
		Message: Message{
			ID:          uuid.New().String(),
			TS:          now.UnixMilli(),
			Text:        text,
			DisplayName: displayName,
		},
	}
	event, err := r.history.appendEvent(event)
	if err != nil {
		slog.Error("Save chat message", "err", err)
		return errors.New("chat history unavailable")
	}

	for _, sub := range r.subscribers {
		select {
		case sub.ch <- event:
		default:
		}
	}
	return nil
}

func (s *InMemoryStore) getOrCreateRoomLocked(streamKey string, now time.Time) *room {
	r, ok := s.rooms[streamKey]
	if ok {
		return r
	}

	r = &room{
		subscribers:  make(map[string]*subscriber),
		history:      s.newHistory(streamKey),
		lastActivity: now,
	}
	s.rooms[streamKey] = r

	return r
}
