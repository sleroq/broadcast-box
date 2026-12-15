import { useContext, useState } from "react";
import { LocaleContext } from "../../../providers/LocaleProvider";

interface ApiSettingsResult {
  name: string
  value: string
}

const ApiPage = () => {
  const { locale } = useContext(LocaleContext)
  const [response] = useState<ApiSettingsResult[]>()

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{locale.admin_page_api.title}</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="whitespace-nowrap text-muted">
            <tr>
              <th className="px-4 py-2 text-left">{locale.admin_page_api.table_header_setting_name}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_api.table_header_value}</th>
            </tr>
          </thead>
          <tbody>
            {response?.map((setting, index) => {
              return (
                <tr key={index} className="odd:bg-input/60">
                  <td className="px-4 py-2 font-medium ">{setting.name}</td>
                  <td className="px-4 py-2 font-medium ">{setting.value}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default ApiPage;
