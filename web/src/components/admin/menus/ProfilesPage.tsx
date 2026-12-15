import { ArrowPathIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { useContext, useEffect, useState } from "react";
import Button from "../../shared/Button";
import ModalTextInput from "../../shared/ModalTextInput";
import ModalMessageBox from "../../shared/ModalMessageBox";
import { LocaleContext } from "../../../providers/LocaleProvider";
import { getIcon } from "../../shared/Icons";
import {
  clearAdminToken,
  getAdminAuthorizationHeader,
  isInvalidAdminSessionResponse,
} from "../adminAuth";

interface Profile {
  streamKey: string;
  token: string;
  isPublic: boolean;
  motd: string;
}

const ProfilesPage = () => {
  const { locale } = useContext(LocaleContext);
  const [response, setResponse] = useState<Profile[]>();
  const [isAddProfileModalOpen, setIsAddProfileModalOpen] = useState<boolean>(false);
  const [isRemoveProfileModalOpen, setIsRemoveProfileModalOpen] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>();

  const copyTokenToClipboard = (token: string) => navigator.clipboard.writeText(token)

  const refreshProfiles = () => {
    fetch(`/api/admin/profiles`, {
      method: "GET",
      headers: {
        Authorization: getAdminAuthorizationHeader(),
      },
    })
      .then((result) => {
        if (isInvalidAdminSessionResponse(result.status)) {
          clearAdminToken();
          return;
        }

        return result.json();
      })
      .then((result) => {
        setResponse(() => result);
      });
  };
  const resetProfileToken = (streamKey: string) => {
    fetch(`/api/admin/profiles/reset-token`, {
      method: "POST",
      headers: {
        Authorization: getAdminAuthorizationHeader(),
      },
      body: JSON.stringify({ streamKey: streamKey }),
    }).then((result) => {
      if (isInvalidAdminSessionResponse(result.status)) {
        clearAdminToken();
        return;
      }

      refreshProfiles();
    });
  };
  const addProfile = (streamKey: string) => {
    fetch(`/api/admin/profiles/add-profile`, {
      method: "POST",
      headers: {
        Authorization: getAdminAuthorizationHeader(),
      },
      body: JSON.stringify({ streamKey: streamKey }),
    }).then((result) => {
      if (isInvalidAdminSessionResponse(result.status)) {
        clearAdminToken();
        return;
      }

      if (result.status === 400) {
        result.text().then((resultText) => setErrorMessage(() => resultText));

        return;
      }

      setIsAddProfileModalOpen(() => false);
      refreshProfiles();
    });
  };
  const removeProfile = (streamKey: string) => {
    fetch(`/api/admin/profiles/remove-profile`, {
      method: "POST",
      headers: {
        Authorization: getAdminAuthorizationHeader(),
      },
      body: JSON.stringify({ streamKey: streamKey }),
    }).then((result) => {
      if (isInvalidAdminSessionResponse(result.status)) {
        clearAdminToken();
        return;
      }

      if (result.status === 400) {
        result.text().then((resultText) => setErrorMessage(() => resultText));

        return;
      }

      setIsRemoveProfileModalOpen(() => "");
      refreshProfiles();
    });
  };

  useEffect(() => {
    refreshProfiles();
  }, []);


  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{locale.admin_page_profiles.title}</h2>

      <div className="overflow-x-auto">
        <ModalTextInput
          title={locale.admin_page_profiles.add_profile_modal_title}
          message={locale.admin_page_profiles.add_profile_modal_message}
          errorMessage={errorMessage}
          placeholder={locale.admin_page_profiles.add_profile_modal_placeholder}
          isOpen={isAddProfileModalOpen}
          canCloseOnBackgroundClick={true}
          onAccept={(result) => addProfile(result.toString())}
          onDeny={() => setIsAddProfileModalOpen(false)}
        />

        <ModalMessageBox
          title={locale.admin_page_profiles.remove_profile_modal_title}
          message={locale.admin_page_profiles.remove_profile_modal_message + " " + isRemoveProfileModalOpen}
          errorMessage={errorMessage}
          isOpen={isRemoveProfileModalOpen !== ""}
          canCloseOnBackgroundClick={true}
          onAccept={() => removeProfile(isRemoveProfileModalOpen)}
          onDeny={() => setIsRemoveProfileModalOpen("")}
        />

        <table className="min-w-full text-sm">
          <thead className="whitespace-nowrap text-muted">
            <tr>
              <th className="px-4 py-2 text-left">{locale.admin_page_profiles.table_header_stream_key}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_profiles.table_header_is_public}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_profiles.table_header_motd}</th>
              <th className="px-4 py-2 text-left">{locale.admin_page_profiles.table_header_token}</th>
              <th className="px-4 py-2 text-left"></th>
            </tr>
          </thead>
          <tbody>
            {response?.map((profile, index) => {
              return (
                <tr key={index} className="odd:bg-input/60">
                  <td className="px-4 py-2 font-medium ">
                    {profile.streamKey}
                  </td>
                  <td className="px-4 py-2 font-medium ">
                    {profile.isPublic
                      ? locale.admin_page_profiles.yes
                      : locale.admin_page_profiles.no}
                  </td>
                  <td className="px-4 py-2">{profile.motd}</td>
                  <td className="px-4 py-2 flex flex-row justify-between items-center">
                    <button
                      title={locale.admin_page_profiles.copy}
                      className="flex min-h-11 items-center gap-2 hover:text-accent"
                      onClick={() => copyTokenToClipboard(profile.token)}>
                      {getIcon("Copy")}
                      {profile.token}
                    </button>
                    <button
                      className="rounded-xl p-3 hover:bg-input"
                      aria-label={locale.admin_page_profiles.reset}
                      onClick={() => resetProfileToken(profile.streamKey)}>
                      <ArrowPathIcon className="size-5" />
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      className="rounded-xl p-3 hover:bg-input"
                      aria-label={locale.admin_page_profiles.remove_profile_modal_title}
                      onClick={() => setIsRemoveProfileModalOpen(profile.streamKey)}>
                      <XMarkIcon className="size-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Button
        title={locale.admin_page_profiles.button_add_profile}
        onClick={() => setIsAddProfileModalOpen(() => true)}
      />
    </div>
  );
};
export default ProfilesPage;
