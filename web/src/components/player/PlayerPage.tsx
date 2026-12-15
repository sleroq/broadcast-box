import { useCallback, useContext, useEffect, useState } from "react";
import ReactGridLayout, { useContainerWidth } from "react-grid-layout";
import Player from "../../fork/moq/ProtocolPlayer";
import { playerHeight, type PlayerLayout } from "../../fork/moq/layout";
import type { ReactionSender } from "./Player";
import { useNavigate } from "react-router";
import { CinemaModeContext } from "../../providers/CinemaModeProvider";
import ModalTextInput from "../shared/ModalTextInput";
import { PlusIcon } from '@heroicons/react/20/solid';
import { normalizeStreamKey } from '../../fork/moq/config';
import AvailableStreams from "../selection/AvailableStreams";
import { LocaleContext } from "../../providers/LocaleProvider";
import ChatPanel from "./components/ChatPanel";
import { ChatAdapter } from "../../hooks/useChatSession";
import { StreamMOTD } from "./components/StreamMOTD";
import { StreamStatus } from "../../providers/StatusProvider";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const PlayerPage = () => {
  const navigate = useNavigate();
  const { width: playerGridWidth, containerRef: playerGridRef } = useContainerWidth();
  const { locale } = useContext(LocaleContext);
  const { cinemaMode } = useContext(CinemaModeContext);
  const [streamKeys, setStreamKeys] = useState<string[]>([normalizeStreamKey(window.location.pathname.substring(1))]);
  const [isModalOpen, setIsModelOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(() => localStorage.getItem("chat-open") !== "false");
  const [chatAdapters, setChatAdapters] = useState<Record<string, ChatAdapter | undefined>>({});
  const [reactionSenders, setReactionSenders] = useState<Record<string, ReactionSender | undefined>>({});
  const [streamStatuses, setStreamStatuses] = useState<Record<string, StreamStatus | undefined>>({});
  const [playerLayouts, setPlayerLayouts] = useState<Record<string, PlayerLayout | undefined>>({});
  const [chatDisplayName, setChatDisplayName] = useState<string>(() => localStorage.getItem("chatDisplayName") ?? "");

  useEffect(() => {
    localStorage.setItem("chat-open", String(isChatOpen));
  }, [isChatOpen]);

  const addStream = (value: string) => {
    const streamKey = value.trim().replace(/ /g, "_");
    if (!streamKey) return;
    if (streamKeys.some((key: string) => key.toLowerCase() === streamKey.toLowerCase())) {
      return;
    }
    setStreamKeys((prev) => [...prev, streamKey]);
    setIsModelOpen((prev) => !prev);
  };

  const setStreamChatAdapter = useCallback((streamKey: string, adapter: ChatAdapter | undefined) => {
    setChatAdapters((current) => {
      if (current[streamKey] === adapter) {
        return current;
      }

      return {
        ...current,
        [streamKey]: adapter,
      };
    });
  }, []);

  const setStreamReactionSender = useCallback((streamKey: string, sender: ReactionSender | undefined) => {
    setReactionSenders((current) => {
      if (current[streamKey] === sender) {
        return current;
      }

      return {
        ...current,
        [streamKey]: sender,
      };
    });
  }, []);

  const setStreamStatus = useCallback((streamKey: string, status: StreamStatus | undefined) => {
    setStreamStatuses((current) => {
      if (current[streamKey] === status) {
        return current;
      }

      return {
        ...current,
        [streamKey]: status,
      };
    });
  }, []);

  const setStreamLayout = useCallback((streamKey: string, layout: PlayerLayout | undefined) => {
    setPlayerLayouts((current) => {
      const previous = current[streamKey];
      if (previous?.aspectRatio === layout?.aspectRatio && previous?.controlsHeight === layout?.controlsHeight) {
        return current;
      }
      if (!layout) {
        const next = { ...current };
        delete next[streamKey];
        return next;
      }
      return { ...current, [streamKey]: layout };
    });
  }, []);

  const removeStream = (streamKey: string) => {
    setStreamKeys((prev) => prev.filter((key) => key !== streamKey));
    setStreamLayout(streamKey, undefined);
    setChatAdapters((current) => {
      const next = { ...current };
      delete next[streamKey];
      return next;
    });
    setReactionSenders((current) => {
      const next = { ...current };
      delete next[streamKey];
      return next;
    });
    setStreamStatuses((current) => {
      const next = { ...current };
      delete next[streamKey];
      return next;
    });
  };

  const saveDisplayName = useCallback((value: string) => {
    setChatDisplayName(value);
    localStorage.setItem("chatDisplayName", value);
  }, []);

  const isSingleStream = streamKeys.length === 1;
  const [viewportHeight, setViewportHeight] = useState(window.innerHeight);
  useEffect(() => {
    const resize = () => setViewportHeight(window.innerHeight);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const isMobilePlayer = playerGridWidth < 768;
  const playerGridColumns = isSingleStream || isMobilePlayer ? 1 : 2;
  const playerGridGap = 8;
  const playerGridRowHeight = 16;
  const playerGridItemPixelWidth = (playerGridWidth - playerGridGap * (playerGridColumns - 1)) / playerGridColumns;
  const playerGridItemWidth = 12 / playerGridColumns;
  const isSingleStreamChatSidebar = isSingleStream && isChatOpen && playerGridItemPixelWidth >= 1024;
  const chatGap = cinemaMode ? 0 : 16;
  const chatSidebarWidth = 320 + chatGap;
  const chatBelowHeight = isChatOpen && !isSingleStreamChatSidebar ? (isSingleStream ? 320 : 384) + chatGap : 0;
  const playerWidth = Math.max(0, playerGridItemPixelWidth - (isSingleStreamChatSidebar ? chatSidebarWidth : 0));
  const heightLimit = Math.max(220, viewportHeight - (cinemaMode ? 0 : 104));
  const mediaHeight = (key: string) => cinemaMode && isSingleStream && !chatBelowHeight ? heightLimit
    : Math.min(heightLimit, Math.max(224, playerHeight(playerWidth, playerLayouts[key])));
  const hasMotd = streamKeys.some(key => streamStatuses[key]?.isOnline && streamStatuses[key]?.motd);
  const playerGridCardHeight = Math.ceil(Math.max(...streamKeys.map(mediaHeight)) + (hasMotd ? 24 : 0) + chatBelowHeight);
  const playerGridCardRows = Math.max(1, Math.ceil((playerGridCardHeight + playerGridGap) / (playerGridRowHeight + playerGridGap)));
  const chatPanelVariant = isSingleStreamChatSidebar ? "sidebar" : (isSingleStream ? "compact-below" : "below");

  return (
    <div>
      <h1 className="sr-only">{streamKeys.join(", ")}</h1>
      {isModalOpen && (
        <ModalTextInput<string>
          title={locale.player_page.modal_add_stream_title}
          message={locale.player_page.modal_add_stream_message}
          placeholder={locale.player_page.modal_add_stream_placeholder}
          isOpen={isModalOpen}
          canCloseOnBackgroundClick={true}
          onClose={() => setIsModelOpen(false)}
          onAccept={(result: string) => addStream(result)}
        >
          <AvailableStreams
            showHeader={false}
            onClickOverride={(streamKey) => addStream(streamKey)}
          />
        </ModalTextInput>
      )}

      <div className={`flex flex-col w-full items-center ${cinemaMode ? "" : "mx-auto max-w-[1400px] px-3 py-4 sm:px-8 sm:py-6"}`} >
        <div ref={playerGridRef} className="w-full">
          <ReactGridLayout
            dragConfig={{
              enabled: !isSingleStream && !isMobilePlayer,
              handle: ".player-drag-handle",
              cancel: ".player-drag-cancel,button,input,textarea,a,[role='button']",
            }}
            resizeConfig={{ enabled: !isSingleStream && !isMobilePlayer }}
            layout={streamKeys.map((streamKey, index) => ({
              i: `${streamKey}_player_card`,
              x: (index % playerGridColumns) * playerGridItemWidth,
              y: Math.floor(index / playerGridColumns) * playerGridCardRows,
              w: playerGridItemWidth,
              h: playerGridCardRows,
              minW: Math.min(12, Math.ceil(340 * 12 / playerGridWidth)),
            }))}
            width={playerGridWidth}
            gridConfig={{ cols: 12, rowHeight: playerGridRowHeight, margin: [playerGridGap, playerGridGap], containerPadding: [0, 0] }}
          >
            {streamKeys.map((streamKey, index) => {
              return (
                <div key={`${streamKey}_player_card`} className="min-w-0 flex h-full flex-col gap-1 overflow-hidden">
                  <div
                    className={`relative flex min-h-0 flex-1 w-full ${isSingleStreamChatSidebar ? 'flex-row' : 'flex-col'}`}
                    style={{ gap: chatGap, maxHeight: mediaHeight(streamKey) + chatBelowHeight }}
                  >
                    <div className="min-w-0 min-h-0 flex-1">
                      <Player
                        key={`${streamKey}_player`}
                        streamKey={streamKey}
                        cinemaMode={cinemaMode}
                        startMuted={index > 0}
                        fillContainer
                        isChatOpen={isChatOpen}
                        onToggleChat={() => setIsChatOpen((prev) => !prev)}
                        onChatAdapterChange={setStreamChatAdapter}
                        onReactionSenderChange={setStreamReactionSender}
                        onStreamStatusChange={setStreamStatus}
                        onLayoutChange={setStreamLayout}
                        onCloseStream={isSingleStream ? () => navigate("/") : () => removeStream(streamKey)}
                      />
                    </div>

                    <ChatPanel
                      streamKey={streamKey}
                      variant={chatPanelVariant}
                      isOpen={isChatOpen}
                      adapter={chatAdapters[streamKey]}
                      displayName={chatDisplayName}
                      onReaction={reactionSenders[streamKey]}
                      onDisplayNameChange={saveDisplayName}
                    />
                  </div>

                  <StreamMOTD
                    isOnline={streamStatuses[streamKey]?.isOnline ?? false}
                    motd={streamStatuses[streamKey]?.motd ?? ""}
                  />
                </div>
              );
            })}
          </ReactGridLayout>
        </div>

        <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-medium text-muted">
          <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-surface px-3 py-3 text-foreground hover:bg-input" onClick={() => setIsModelOpen(true)}>
            <PlusIcon className="size-5 text-accent" />{locale.player_page.modal_add_stream_title}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;
