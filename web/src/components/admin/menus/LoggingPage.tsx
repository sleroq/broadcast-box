import { useContext, useEffect, useState } from "react";
import { LocaleContext } from "../../../providers/LocaleProvider";
import {
  clearAdminToken,
  getAdminAuthorizationHeader,
  isInvalidAdminSessionResponse,
} from "../adminAuth";

const LoggingPage = () => {
  const { locale } = useContext(LocaleContext)
  const [response, setResponse] = useState<string>()

  const getLogs = () => {
    fetch(`/api/admin/logging`, {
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

        return result.text();
      })
      .then((result) => {
        const reversed: string[] = result?.split('\n').reverse() ?? [""]
        setResponse(() => reversed.join('\n').toString())
      });
  };

  useEffect(() => getLogs(), [])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{locale.admin_page_logging.title}</h2>

      <div className="whitespace-pre-wrap wrap-anywhere overflow-auto max-h-[60dvh] font-mono text-sm">
        {response}
      </div>
    </div>
  );
}
export default LoggingPage;
