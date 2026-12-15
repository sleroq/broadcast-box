import type { localeInterface } from "./localeInterface"

const locale_da: localeInterface = {
  locale: "da",
  navigation: {
    skip: "Gå til indhold",
    language: "Sprog",
    theme: "Tema",
    browser_language: "Browserens sprog",
    themes: {
      dark: "Mørkt",
      light: "Lyst",
      system: "System",
      ocean: "Hav",
    },
    close: "Luk",
  },
  frontpage: {
    obs: {
      title: "Stream med OBS",
      service: "Åbn Indstillinger → Stream i OBS, og vælg WHIP som tjeneste.",
      server: "Indsæt denne adresse i Server:",
      token: "Brug din streamnøgle som Bearer Token. Klik på OK og derefter på Start streaming.",
      copy: "Kopiér serveradresse",
      copied: "Kopieret",
    },
    publish_subtitle: "Del din skærm eller dit kamera med WebRTC.",
    publish_title: "Send en stream",
    welcome: "Se en stream",
    welcome_subtitle: "Se live med MoQ eller WebRTC.",

    toggle_watch: "Se",
    toggle_stream: "Send",

    stream_input_label: "Stream-nøgle",
    stream_input_placeholder_share: "Indtast din sendenøgle",
    stream_input_placeholder_join: "Indtast en stream-nøgle",

    stream_button_stream_start: "Klargør udsendelse",
    stream_button_stream_join: "Deltag i stream",
  },

  available_streams: {
    title: "Aktuelle streams",
    stream_join_message: "Klik på et stream for at deltage",
    no_streams_message: "Ingen streams tilgængelige i øjeblikket",
  },

  statistics: {
    start: "Startet",
    runtime: "Varighed",
    title: "Statistik",
    no_statistics_available: "Ingen statistik tilgængelig i øjeblikket",
    no_sessions: "Ingen sessioner tilgængelige",

    whep_sessions: "WHEP-sessioner",

    video: "Video",
    video_tracks: "Videospor",
    video_track_not_available: "Ingen videospor",
    video_bitrate: "Bitrate",
    video_bitrate_total_out: "Bitrate ud",

    audio: "Lyd",
    audio_tracks: "Lydspor",
    audio_track_not_available: "Ingen lydspor",

    button_watch_stream: "Se stream",

    rid: "RID",
    layer: "Lag",
    packets_received: "Modtagne pakker",
    packets_dropped: "Tabte pakker",
    packets_written: "Sendte pakker",
    last_key_frame: "Sidste nøglebillede",
    timestamp: "Tidsstempel",
    sequence_number: "Sekvensnummer"
  },

  player_header: {
    error: "Fejl",
    success: "Succes",
    warning: "Advarsel",

    mediaAccessError_default: "Kunne ikke få adgang til dine medieenheder",
    mediaAccessError_noMediaDevices: "MediaDevices API blev ikke fundet. Udgivelse i Broadcast Box kræver HTTPS",
    mediaAccessError_notAllowedError: "Du kan ikke streame med dit kamera, adgangen er blevet deaktiveret.",
    mediaAccessError_notFoundError: "Det ser ud til, at du ikke har et kamera, eller at adgangen er blokeret\nTjek kameraindstillinger, browser- og systemtilladelser.",

    connection_established: "Live: Streamer i øjeblikket til",
    connection_disconnected: "WebRTC er afbrudt eller kunne ikke oprette forbindelse",
    connection_failed: "Kunne ikke starte Broadcast Box-session",
    connection_has_packetloss: "WebRTC oplever pakketab",

    publish_screen: "Del skærm eller vindue",
    publish_webcam: "Del kamera",

    button_end_stream: "Afslut stream"
  },

  player_page: {
    cinema_mode_disable: "Deaktiver biotilstand",
    cinema_mode_enable: "Aktiver biotilstand",

    modal_add_stream_title: "Tilføj stream",
    modal_add_stream_message: "Indsæt stream-nøgle for at tilføje til multi-stream",
    modal_add_stream_placeholder: "Indsæt nøglen til den stream, du vil tilføje",

  },

  player: {
    play: "Afspil",
    pause: "Sæt på pause",
    mute: "Slå lyd fra",
    unmute: "Slå lyd til",
    volume: "Lydstyrke",
    retry: "Prøv igen",
    go_live: "Gå til live",
    chat: "Vis eller skjul chat",
    close: "Luk stream",
    fullscreen: "Fuld skærm",
    exit_fullscreen: "Afslut fuld skærm",
    switch_to: "Skift til",
    settings: "MoQ-indstillinger og statistik",
    auto: "Automatisk",
    audio_layer: "Lydlag",
    video_layer: "Videolag",
    ms: "ms",
    fixed_delay: "Fast forsinkelse",
    delay: "Afspilningsforsinkelse",
    reconnecting: "Genopretter forbindelsen…",
    buffering: "Indlæser…",
    unsupported: "Videokodek understøttes ikke",
    picture: "Billede i billede",
    message_is_not_online: "streamer ikke i øjeblikket",
    message_loading_video: "Indlæser video",
    message_error: "Fejl",

    stream_status_offline: "Offline"
  },

  stream_status: {
    message_current_viewers: "Nuværende seere"
  },

  profile_settings: {
    title: "Profilindstillinger",
    subTitle: "Konfigurer streamingprofil",

    toggle_stream_privacy_label: "Privatliv",
    toggle_stream_privacy_title_left: "Privat",
    toggle_stream_privacy_title_right: "Offentlig",

    input_motd_label: "Dagens besked",
    button_save_label: "Gem"
  },

  admin_login: {
    login_input_dialog_title: "Login",
    login_input_dialog_message: "Indsæt admin-token for at logge ind",
    login_input_dialog_placeholder: "Admin-token",
    error_message_login_failed: "Login mislykkedes",
    button_login_text: "Login"
  },

  admin_page: {
    title: "Adminportal",
    menu_api: "API",
    menu_logging: "Logning",
    menu_logout: "Log ud",
    menu_profiles: "Profiler",
    menu_settings: "Indstillinger",
    menu_status: "Status"
  },

  admin_page_api: {
    title: "API-indstillinger",
    table_header_setting_name: "Indstilling",
    table_header_value: "Værdi"
  },

  admin_page_logging: {
    title: "Logning",
    table_header_setting_name: "Indstilling",
    table_header_value: "Værdi"
  },

  admin_page_profiles: {
    copy: "Kopiér token",
    reset: "Nulstil token",
    title: "Profiloversigt",

    add_profile_modal_title: "Tilføj profil",
    add_profile_modal_message: "Indsæt en nøgle for at tilføje en ny stream",
    add_profile_modal_placeholder: "Skriv ny stream-nøgle her",

    remove_profile_modal_title: "Fjern profil",
    remove_profile_modal_message: "Er du sikker på, at du vil fjerne",

    table_header_stream_key: "Stream-nøgle",
    table_header_is_public: "Er offentlig",
    table_header_motd: "Motd",
    table_header_token: "Token",

    button_add_profile: "Tilføj profil",

    yes: "Ja",
    no: "Nej"
  },

  admin_page_status_page: {
    title: "Stream-statusoversigt",

    table_header_stream_key: "Stream-nøgle",
    table_header_is_public: "Er offentlig",
    table_header_video_tracks: "Videospor",
    table_header_audio_tracks: "Lydspor",
    table_header_sessions: "Sessioner",
    table_header_total_packets: "Samlede pakker",

    yes: "ja",
    no: "nej"
  },

  shared_component_card: {
    button_accept: "Acceptér"
  },
  shared_component_text_input_modal: {
    button_accept: "Acceptér"
  },
  shared_component_text_input_dialog: {
    button_accept: "Acceptér"
  },

  chat: {
    title: "Chat",
    as_user: "Som",
    choose_name: "Vælg et navn",
    save_name: "Gem navn",
    name_too_long: "Navnet er for langt",
    placeholder_input: "Skriv en besked",
    button_reaction_title: "Send reaktion",
    button_change_display_name_title: "Skift visningsnavn",
    button_send_title: "Send besked",
    status_connecting: "forbinder",
    status_connected: "forbundet",
    status_error: "fejl",
    status_disconnected: "afbrudt",
    no_messages_yet: "Ingen chatbeskeder endnu.",
    error_failed_to_connect: "Kunne ikke forbinde til chat",
    error_not_connected: "Chat er ikke forbundet",
    error_failed_to_send: "Kunne ikke sende besked",
    display_name_title: "Visningsnavn",
    display_name_placeholder: "Indtast visningsnavn",
  },
}
export default locale_da
