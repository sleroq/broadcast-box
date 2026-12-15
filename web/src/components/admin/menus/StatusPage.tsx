import { useCallback, useContext, useEffect, useState } from "react";
import { LocaleContext } from "../../../providers/LocaleProvider";
import {
  clearAdminToken,
  getAdminAuthorizationHeader,
  isInvalidAdminSessionResponse,
} from "../adminAuth";

const StatusPage = () => {
  const { locale } = useContext(LocaleContext)
  const [response, setResponse] = useState<StatusResult[]>()
  const statusRefreshIntervalMs = 5000

  const refreshStatus = useCallback(() => {
    fetch(`/api/admin/status`, {
      method: "GET",
      headers: {
        Authorization: getAdminAuthorizationHeader(),
      },
    })
      .then((result) => {
        if (isInvalidAdminSessionResponse(result.status)) {
          clearAdminToken()
          return;
        }

        return result.json();
      })
      .then((result) => {
        setResponse(() => result)
      });
  }, []);

  useEffect(() => {
    refreshStatus()
    const interval = setInterval(refreshStatus, statusRefreshIntervalMs);

    return () => clearInterval(interval);
  }, [refreshStatus, statusRefreshIntervalMs])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{locale.admin_page_status_page.title}</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="whitespace-nowrap text-muted">
            <tr>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_stream_key}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_is_public}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_video_tracks}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_audio_tracks}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_sessions}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_status_page.table_header_total_packets}</th>
            </tr>
          </thead>
          <tbody>
            {response?.sort().map((status, index) => {
              const totalVideoPackets = status.videoTracks.reduce(
                (sum, track) => sum + track.packetsReceived,
                0
              );
              const totalAudioPackets = status.audioTracks.reduce(
                (sum, track) => sum + track.packetsReceived,
                0
              );
              const totalPackets = totalVideoPackets + totalAudioPackets;

              return (
                <tr key={index} className="odd:bg-input/60">
                  <td className="px-4 py-2 font-medium ">{status.streamKey}</td>
                  <td className="px-4 py-2 font-medium ">{status.isPublic ? locale.admin_page_status_page.yes : locale.admin_page_status_page.no}</td>
                  <td className="px-4 py-2">{status.videoTracks.length}</td>
                  <td className="px-4 py-2">{status.audioTracks.length}</td>
                  <td className="px-4 py-2">{status.sessions.length}</td>
                  <td className="px-4 py-2">{totalPackets}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default StatusPage;

interface WhepSession {
  id: string;

  audioLayerCurrent: string;
  audioTimestamp: string;
  audioPacketsWritten: number;
  audioSequenceNumber: number;

  videoLayerCurrent: string;
  videoTimestamp: string;
  videoPacketsWritten: number;
  videoSequenceNumber: number;

  sequenceNumber: number;
  timestamp: number;
}

interface StatusResult {
  streamKey: string;
  isPublic: boolean;

  videoTracks: VideoTrack[];
  audioTracks: AudioTrack[];

  sessions: WhepSession[];
}

interface VideoTrack {
  rid: string;
  packetsReceived: number;
  lastKeyframe: string;
}

interface AudioTrack {
  rid: string;
  packetsReceived: number;
}
