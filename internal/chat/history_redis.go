package chat

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

func openRedis(url string) (*redis.Client, error) {
	options, err := redis.ParseURL(url)
	if err != nil {
		return nil, errors.New("invalid REDIS_URL")
	}
	// Retrying an ambiguous RPUSH could duplicate a delivered message.
	options.MaxRetries = -1
	client := redis.NewClient(options)
	if err := client.Ping(context.Background()).Err(); err != nil {
		_ = client.Close()
		return nil, fmt.Errorf("connect to Redis: %w", err)
	}
	return client, nil
}

type redisHistory struct {
	client *redis.Client
	key    string
	limit  int64
	ttl    time.Duration
}

// Event.ID is deliberately omitted from the chat.history wire format.
type storedEvent struct {
	ID uint64 `json:"id"`
	Event
}

func (h *redisHistory) events() ([]Event, error) {
	ctx := context.Background()
	pipe := h.client.TxPipeline()
	rows := pipe.LRange(ctx, h.key, -h.limit, -1)
	pipe.PExpire(ctx, h.key, h.ttl)
	if _, err := pipe.Exec(ctx); err != nil {
		return nil, err
	}

	events := make([]Event, 0, len(rows.Val()))
	for _, row := range rows.Val() {
		var entry storedEvent
		if err := json.Unmarshal([]byte(row), &entry); err != nil {
			return nil, err
		}
		entry.Event.ID = entry.ID
		events = append(events, entry.Event)
	}
	return events, nil
}

func (h *redisHistory) appendEvent(event Event) (Event, error) {
	ctx := context.Background()
	// A single Broadcast Box process owns each room. Its lock covers this
	// read and append. List length stops tracking IDs once we start trimming.
	var last storedEvent
	row, err := h.client.LIndex(ctx, h.key, -1).Result()
	if err == nil {
		if err := json.Unmarshal([]byte(row), &last); err != nil {
			return Event{}, err
		}
	} else if !errors.Is(err, redis.Nil) {
		return Event{}, err
	}

	event.ID = last.ID + 1
	data, err := json.Marshal(storedEvent{ID: event.ID, Event: event})
	if err != nil {
		return Event{}, err
	}

	pipe := h.client.TxPipeline()
	pipe.RPush(ctx, h.key, data)
	pipe.LTrim(ctx, h.key, -h.limit, -1)
	pipe.PExpire(ctx, h.key, h.ttl)
	_, err = pipe.Exec(ctx)
	return event, err
}
