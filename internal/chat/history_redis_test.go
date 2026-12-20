package chat

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	"github.com/stretchr/testify/require"
)

func startRedisChat(t *testing.T) *Manager {
	t.Helper()
	server, err := exec.LookPath("redis-server")
	if err != nil {
		t.Skip("redis-server not installed")
	}
	dir := t.TempDir()
	socket := filepath.Join(dir, "redis.sock")
	cmd := exec.CommandContext(t.Context(), server, "--port", "0", "--unixsocket", socket, "--dir", dir)
	require.NoError(t, cmd.Start())
	t.Cleanup(func() { _ = cmd.Wait() })
	t.Setenv("REDIS_URL", "unix://"+socket)
	t.Setenv("CHAT_MAX_HISTORY", "2")
	t.Setenv("CHAT_DEFAULT_TTL", "1m")

	var first *Manager
	require.Eventually(t, func() bool {
		first, err = NewManager()
		return err == nil
	}, 5*time.Second, 50*time.Millisecond)
	return first
}

func TestRedisHistoryAcrossRestart(t *testing.T) {
	first := startRedisChat(t)
	for _, text := range []string{"one", "two", "three"} {
		require.NoError(t, first.SendToStream("room", text, "Alice"))
	}
	first.Stop()
	client, err := openRedis(os.Getenv("REDIS_URL"))
	require.NoError(t, err)
	defer func() { require.NoError(t, client.Close()) }()
	require.Equal(t, int64(2), client.LLen(t.Context(), "chat:history:room").Val())
	require.Positive(t, client.PTTL(t.Context(), "chat:history:room").Val())

	next, err := NewManager()
	require.NoError(t, err)
	defer next.Stop()
	ch, unsubscribe, events, err := next.SubscribeStream("room", 0)
	require.NoError(t, err)
	defer unsubscribe()
	require.Len(t, events, 2)
	require.Equal(t, "two", events[0].Message.Text)
	require.Equal(t, "three", events[1].Message.Text)
	require.Equal(t, uint64(3), events[1].ID)

	session := next.Connect("room")
	require.NoError(t, next.Send(session, "four", "Bob"))
	var live Event
	select {
	case live = <-ch:
	case <-time.After(time.Second):
		t.Fatal("missing live event")
	}
	require.Equal(t, uint64(4), live.ID)
	_, done, resumed, err := next.Subscribe(session, 3)
	require.NoError(t, err)
	defer done()
	require.Equal(t, []Event{live}, resumed)

	_, leave, other, err := next.SubscribeStream("another room", 0)
	require.NoError(t, err)
	defer leave()
	require.Empty(t, other)
}
