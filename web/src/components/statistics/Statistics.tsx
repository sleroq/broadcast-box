import { useContext, useEffect, useState } from "react";
import { StatusContext, StatusResult, WhepSession } from "../../providers/StatusProvider";
import { useNavigate } from "react-router";
import Button from "../shared/Button";
import { LocaleContext } from "../../providers/LocaleProvider";

const Statistics = () => {
  const { activeStreamsStatus: streamStatus, refreshStatus, subscribe, unsubscribe } = useContext(StatusContext);
  const navigate = useNavigate();
  const { locale } = useContext(LocaleContext)
  const [nowMs, setNowMs] = useState<number>(() => Date.now())

  const sortByStreamKey = (a: StatusResult, b: StatusResult) => a.streamKey.localeCompare(b.streamKey)
  const sortByUuid = (a: WhepSession, b: WhepSession) => a.id.localeCompare(b.id)
  const bytesToMbps = (bytesPerSecond: number) => ((bytesPerSecond * 8) / 1_000_000).toFixed(2);
  const runtime = (startTime: Date): number => nowMs - startTime.getTime()
  const formatRuntime = (ms: number): string => { 
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const seconds = Math.floor((ms / 1000) % 60);

    return `${hours}h ${minutes}m ${seconds}s`;
  };

  useEffect(() => {
    subscribe()
    refreshStatus();

    return () => unsubscribe();
  }, [refreshStatus, subscribe, unsubscribe]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 tabular-nums wrap-anywhere">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">{locale.statistics.title}</h1>

      {streamStatus?.length === 0 && (
        <p className="text-muted">{locale.statistics.no_statistics_available}</p>
      )}

      <div className="space-y-6">
        {streamStatus?.slice().sort(sortByStreamKey)
          .map((status, i) => (
            <div key={i} className="rounded-2xl bg-surface p-5 space-y-6 text-sm [&_strong]:font-medium [&_strong]:text-muted">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <h2 className="text-2xl font-semibold text-accent">{status.streamKey}</h2>
                <div className="text-muted">
                  {locale.statistics.start}: {new Date(status.streamStart).toLocaleString(locale.locale)} · {locale.statistics.runtime}: {formatRuntime(runtime(new Date(status.streamStart)))}
                </div>
                <Button
                  title={locale.statistics.button_watch_stream}
                  onClick={() => navigate(`/${status.streamKey}`)}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* VideoTracks */}
                <div>
                  <h3 className="text-lg font-semibold mb-2">{locale.statistics.video_tracks}</h3>
                  <div className="space-y-3">
                    {status.videoTracks.length === 0 && (
                      <p className="text-muted">{locale.statistics.video_track_not_available}</p>
                    )}
                    {status.videoTracks.map((stream, index) => (
                      <div key={index} className="rounded-xl p-4 bg-background space-y-1" >
                        <div><strong>{locale.statistics.rid}:</strong> {stream.rid}</div>
                        <div><strong>{locale.statistics.video_bitrate}:</strong> {bytesToMbps(stream.bitrate)} Mbps</div>
                        <div><strong>{locale.statistics.video_bitrate_total_out}:</strong> {bytesToMbps(status.sessions.reduce((prev, curr) => prev + curr.videoBitrate, 0))} Mbps</div>
                        <div><strong>{locale.statistics.packets_received}:</strong> {stream.packetsReceived}</div>
                        <div><strong>{locale.statistics.packets_dropped}:</strong> {stream.packetsDropped}</div>
                        <div><strong>{locale.statistics.last_key_frame}:</strong> {new Date(stream.lastKeyframe).toISOString()}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AudioTracks */}
                <div>
                  <h3 className="text-lg font-semibold mb-2">{locale.statistics.audio_tracks}</h3>
                  <div className="space-y-3">
                    {status.audioTracks.length === 0 && (
                      <p className="text-muted">{locale.statistics.audio_track_not_available}</p>
                    )}
                    {status.audioTracks.map((stream, index) => (
                      <div key={index} className="rounded-xl p-4 bg-background space-y-1">
                        <div><strong>{locale.statistics.rid}:</strong> {stream.rid}</div>
                        <div><strong>{locale.statistics.packets_received}:</strong> {stream.packetsReceived}</div>
                        <div><strong>{locale.statistics.packets_dropped}:</strong> {stream.packetsDropped}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* WhepSessions */}
              <div>
                <h3 className="text-lg font-semibold mb-2">{locale.statistics.whep_sessions}</h3>
                <div className="grid grid-cols-1 gap-4">
                  {status.sessions.length === 0 && (
                    <p className="text-muted">{locale.statistics.no_sessions}</p>
                  )}
                  {status.sessions.slice().sort(sortByUuid)
                    .map((session, index) => (
                      <div key={index} className="rounded-xl p-4 bg-background space-y-1">
                        <div><strong>ID:</strong> {session.id}</div>
                        <div className="mb-2" />

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <div className="text-base"><strong>{locale.statistics.audio}</strong> </div>
                            <div><strong>{locale.statistics.layer}:</strong> {session.audioLayerCurrent}</div>
                            <div><strong>{locale.statistics.packets_written}:</strong> {session.audioPacketsWritten}</div>
                            <div><strong>{locale.statistics.timestamp}:</strong> {session.audioTimestamp}</div>
                            <div><strong>{locale.statistics.sequence_number}:</strong> {session.audioSequenceNumber}</div>
                          </div>


                          <div>
                            <div className="text-base"><strong>{locale.statistics.video}</strong> </div>
                            <div><strong>{locale.statistics.layer}:</strong> {session.videoLayerCurrent}</div>
                            <div><strong>{locale.statistics.timestamp}:</strong> {session.videoTimestamp}</div>
                            <div><strong>{locale.statistics.video_bitrate}:</strong> {bytesToMbps(session.videoBitrate)} Mbps</div>
                            <div><strong>{locale.statistics.packets_written}:</strong> {session.videoPacketsWritten}</div>
                            <div><strong>{locale.statistics.sequence_number}:</strong> {session.videoSequenceNumber}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Statistics;
