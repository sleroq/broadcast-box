package chat

import (
	"os"
	"strconv"
	"time"

	"github.com/glimesh/broadcast-box/internal/environment"
)

const (
	DefaultMaxHistory      = 10000
	DefaultTTL             = 72 * time.Hour
	DefaultCleanupInterval = 1 * time.Hour

	EventTypeMessage = "message"
)

type Message struct {
	ID          string `json:"id"`
	TS          int64  `json:"ts"`
	Text        string `json:"text"`
	DisplayName string `json:"displayName"`
}

type Event struct {
	ID      uint64  `json:"-"`
	Type    string  `json:"type"`
	Message Message `json:"message"`
}

type Session struct {
	ID           string
	StreamKey    string
	LastActivity time.Time
}

type Store interface {
	Connect(streamKey string, now time.Time) string
	GetSession(sessionID string, now time.Time) (*Session, bool)
	TouchSession(sessionID string, now time.Time) bool
	Subscribe(sessionID string, lastEventID uint64, now time.Time) (chan Event, func(), []Event, error)
	SubscribeStream(streamKey string, lastEventID uint64, now time.Time) (chan Event, func(), []Event, error)
	Send(sessionID string, text string, displayName string, now time.Time) error
	SendToStream(streamKey string, text string, displayName string, now time.Time) error
	Cleanup(now time.Time, ttl time.Duration)
}

type Manager struct {
	store           Store
	defaultTTL      time.Duration
	cleanupInterval time.Duration
	stop            chan struct{}
	closeHistory    func() error
}

func durationSetting(name string, fallback time.Duration) time.Duration {
	if d, err := time.ParseDuration(os.Getenv(name)); err == nil && d > 0 {
		return d
	}
	return fallback
}

func NewManager() (*Manager, error) {
	maxHistory, err := strconv.Atoi(os.Getenv(environment.ChatMaxHistory))
	if err != nil || maxHistory <= 0 {
		maxHistory = DefaultMaxHistory
	}
	defaultTTL := durationSetting(environment.ChatDefaultTTL, DefaultTTL)
	cleanupInterval := durationSetting(environment.ChatCleanupInterval, DefaultCleanupInterval)

	store := NewInMemoryStore(maxHistory)
	var closeHistory func() error
	if url := os.Getenv(environment.RedisURL); url != "" {
		client, err := openRedis(url)
		if err != nil {
			return nil, err
		}
		store.newHistory = func(streamKey string) history {
			return &redisHistory{client: client, key: "chat:history:" + streamKey, limit: int64(maxHistory), ttl: defaultTTL}
		}
		closeHistory = client.Close
	}
	m := NewManagerWithStore(store, defaultTTL, cleanupInterval)
	m.closeHistory = closeHistory
	return m, nil
}

func NewManagerWithStore(store Store, defaultTTL time.Duration, cleanupInterval time.Duration) *Manager {
	m := &Manager{
		store:           store,
		defaultTTL:      defaultTTL,
		cleanupInterval: cleanupInterval,
		stop:            make(chan struct{}),
	}
	go m.cleanupLoop()
	return m
}

func (m *Manager) Connect(streamKey string) string {
	return m.store.Connect(streamKey, time.Now())
}

func (m *Manager) GetSession(sessionID string) (*Session, bool) {
	return m.store.GetSession(sessionID, time.Now())
}

func (m *Manager) TouchSession(sessionID string) bool {
	return m.store.TouchSession(sessionID, time.Now())
}

func (m *Manager) Subscribe(sessionID string, lastEventID uint64) (chan Event, func(), []Event, error) {
	return m.store.Subscribe(sessionID, lastEventID, time.Now())
}

func (m *Manager) Send(sessionID string, text string, displayName string) error {
	return m.store.Send(sessionID, text, displayName, time.Now())
}

func (m *Manager) SubscribeStream(streamKey string, lastEventID uint64) (chan Event, func(), []Event, error) {
	return m.store.SubscribeStream(streamKey, lastEventID, time.Now())
}

func (m *Manager) SendToStream(streamKey string, text string, displayName string) error {
	return m.store.SendToStream(streamKey, text, displayName, time.Now())
}

func (m *Manager) cleanupLoop() {
	ticker := time.NewTicker(m.cleanupInterval)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			m.cleanup()
		case <-m.stop:
			return
		}
	}
}

func (m *Manager) Stop() {
	close(m.stop)
	if m.closeHistory != nil {
		_ = m.closeHistory()
	}
}

func (m *Manager) cleanup() {
	m.store.Cleanup(time.Now(), m.defaultTTL)
}
