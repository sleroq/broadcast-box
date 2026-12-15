import { useContext, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { StatusContext, StatusResult } from "../../providers/StatusProvider";
import { SignalIcon, PlayIcon } from "@heroicons/react/20/solid";
import { LocaleContext } from '../../providers/LocaleProvider';

interface StreamEntry {
  streamKey: string;
  motd: string;
}

interface AvailableStreamsProps {
  showHeader?: boolean;
  onClickOverride?: (streamKey: string) => void;
}

const AvailableStreams = (props: AvailableStreamsProps) => {
  const navigate = useNavigate();
  const { locale } = useContext(LocaleContext)

  const { activeStreamsStatus: streamStatus, refreshStatus, subscribe, unsubscribe } = useContext(StatusContext)

  useEffect(() => {
    subscribe()
    refreshStatus()

    return () => unsubscribe()
  }, [refreshStatus, subscribe, unsubscribe]);

  const streams = useMemo<StreamEntry[] | undefined>(() =>
    streamStatus?.filter((resultEntry) => resultEntry.videoTracks.length > 0)
      .sort((a: StatusResult, b: StatusResult) => a.streamKey.localeCompare(b.streamKey))
      .map((resultEntry: StatusResult) => ({
        streamKey: resultEntry.streamKey,
        motd: resultEntry.motd
      })), [streamStatus])

  if (!streams) return null;

  return (
    <div className="space-y-3">
      {props.showHeader !== false && (
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <SignalIcon className="size-5 text-accent" />
          {locale.available_streams.title}
          <span className="text-sm font-normal text-muted tabular-nums">{streams.length}</span>
        </h2>
      )}
      {streams.length === 0 && <p className="text-sm text-muted">{locale.available_streams.no_streams_message}</p>}
      {streams.map(({ streamKey, motd }) => (
        <button
          key={streamKey}
          className="flex w-full items-center gap-3 rounded-xl bg-surface px-4 py-3 text-left hover:bg-input"
          onClick={() => props.onClickOverride ? props.onClickOverride(streamKey) : navigate(`/${encodeURIComponent(streamKey)}`)}
        >
          <PlayIcon className="size-5 shrink-0 text-accent" />
          <span className="min-w-0 font-semibold wrap-anywhere">
            {streamKey}
            {motd && <span className="block text-sm font-normal text-muted">{motd}</span>}
          </span>
        </button>
      ))}
    </div>
  );
};

export default AvailableStreams;
