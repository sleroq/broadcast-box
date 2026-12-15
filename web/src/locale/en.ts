import type { localeInterface } from "./localeInterface"

const locale_en: localeInterface = {
  locale: "en",
  navigation: {
    skip: "Skip to content",
    language: "Language",
    theme: "Theme",
    browser_language: "Browser default",
    themes: {
      dark: "Dark",
      light: "Light",
      system: "System",
      ocean: "Ocean",
    },
    close: "Close",
  },
  frontpage: {
    obs: {
      title: "Stream with OBS",
      service: "In OBS, open Settings → Stream and set Service to WHIP.",
      server: "Paste this URL into Server:",
      token: "Enter your stream key as the Bearer Token. Click OK, then Start Streaming.",
      copy: "Copy server URL",
      copied: "Copied",
    },
    publish_subtitle: "Share your screen or camera with WebRTC.",
    publish_title: "Broadcast a stream",
    welcome: "Watch a stream",
    welcome_subtitle: "Watch live with MoQ or WebRTC.",

    toggle_watch: "Watch",
    toggle_stream: "Broadcast",

    stream_input_label: "Stream key",
    stream_input_placeholder_share: "Enter your broadcast key",
    stream_input_placeholder_join: "Enter a stream key",

    stream_button_stream_start: "Set up broadcast",
    stream_button_stream_join: "Join stream",
  },

  available_streams: {
    title: "Current streams",
    stream_join_message: "Click a stream to join it",
    no_streams_message: "No streams currently available",
  },

  statistics: {
    start: "Started",
    runtime: "Duration",
    title: "Statistics",
    no_statistics_available: "No statistics currently available",
    no_sessions: "No sessions available",

    whep_sessions: "WHEP Sessions",

    video: "Video",
    video_tracks: "Video tracks",
    video_track_not_available: "No video tracks",
    video_bitrate: "Bitrate",
    video_bitrate_total_out: "Bitrate outgoing",

    audio: "Audio",
    audio_tracks: "Audio tracks",
    audio_track_not_available: "No audio tracks",

    button_watch_stream: "Watch stream",

    rid: "RID",
    layer: "Layers",
    packets_received: "Packets received",
    packets_dropped: "Packets dropped",
    packets_written: "Packets written",
    last_key_frame: "Last key frame",
    timestamp: "Timestamp",
    sequence_number: "Seq. number"
  },

  player_header: {
    error: "Error",
    success: "Success",
    warning: "Warning",

    mediaAccessError_default: "Could not access your media devices",
    mediaAccessError_noMediaDevices: "MediaDevices API was not found. Publishing in Broadcast Box requires HTTPS",
    mediaAccessError_notAllowedError: "You can't publish stream using your camera, access has been disabled.",
    mediaAccessError_notFoundError: "Seems like you don't have camera. Or the access to it is blocked\nCheck camera settings, browser permissions and system permissions.",

    connection_established: "Live: Currently streaming to",
    connection_disconnected: "WebRTC has disconnected or failed to connect at all",
    connection_failed: "Failed to start Broadcast Box session",
    connection_has_packetloss: "WebRTC is experiencing packet loss",

    publish_screen: "Share screen or window",
    publish_webcam: "Share camera",

    button_end_stream: "End stream"
  },

  player_page: {
    cinema_mode_disable: "Disable cinema mode",
    cinema_mode_enable: "Enable cinema mode",

    modal_add_stream_title: "Add stream",
    modal_add_stream_message: "Insert stream key to add to multi stream",
    modal_add_stream_placeholder: "Insert the key of the stream you want to add",
  },

  player: {
    play: "Play",
    pause: "Pause",
    mute: "Mute",
    unmute: "Unmute",
    volume: "Volume",
    retry: "Retry",
    go_live: "Go live",
    chat: "Toggle chat",
    close: "Close stream",
    fullscreen: "Fullscreen",
    exit_fullscreen: "Exit fullscreen",
    switch_to: "Switch to",
    settings: "MoQ settings and stats",
    auto: "Auto",
    audio_layer: "Audio layer",
    video_layer: "Video layer",
    ms: "ms",
    fixed_delay: "Fixed delay",
    delay: "Playback delay",
    reconnecting: "Reconnecting…",
    buffering: "Buffering…",
    unsupported: "Unsupported video codec",
    picture: "Picture in picture",
    message_is_not_online: "is not currently streaming",
    message_loading_video: "Loading video",
    message_error: "Error",

    stream_status_offline: "Offline"
  },

  stream_status: {
    message_current_viewers: "Current Viewers"
  },

  profile_settings: {
    title: "Profile Settings",
    subTitle: "Configure streaming profile",

    toggle_stream_privacy_label: "Privacy",
    toggle_stream_privacy_title_left: "Private",
    toggle_stream_privacy_title_right: "Public",

    input_motd_label: "Message of the Day",
    button_save_label: "Save"
  },

  admin_login: {
    login_input_dialog_title: "Login",
    login_input_dialog_message: "Insert admin token to log in",
    login_input_dialog_placeholder: "Admin token",
    error_message_login_failed: "Login failed",

    button_login_text: "Login"
  },

  admin_page: {
    title: "Admin Portal",
    menu_api: "API",
    menu_logging: "Logging",
    menu_logout: "Logout",
    menu_profiles: "Profiles",
    menu_settings: "Settings",
    menu_status: "Status"
  },

  admin_page_api: {
    title: "API Settings",
    table_header_setting_name: "Setting",
    table_header_value: "Value"
  },

  admin_page_logging: {
    title: "Logging",
    table_header_setting_name: "Setting",
    table_header_value: "Value"
  },

  admin_page_profiles: {
    copy: "Copy token",
    reset: "Reset token",
    title: "Profiles Overview",

    add_profile_modal_title: "Add Profile",
    add_profile_modal_message: "Insert a key to add a new stream",
    add_profile_modal_placeholder: "Write new stream key here",

    remove_profile_modal_title: "Remove Profile",
    remove_profile_modal_message: "Are you sure you would like to remove",

    table_header_stream_key: "Stream Key",
    table_header_is_public: "Is Public",
    table_header_motd: "Motd",
    table_header_token: "Token",

    button_add_profile: "Add profile",

    yes: "Yes",
    no: "No"
  },

  admin_page_status_page: {
    title: "Stream Status Overview",

    table_header_stream_key: "Stream Key",
    table_header_is_public: "Is Public",
    table_header_video_tracks: "Video Tracks",
    table_header_audio_tracks: "Audio Tracks",
    table_header_sessions: "Sessions",
    table_header_total_packets: "Total Packets",

    yes: "yes",
    no: "no"
  },

  shared_component_card: {
    button_accept: "Accept"
  },
  shared_component_text_input_modal: {
    button_accept: "Accept"
  },
  shared_component_text_input_dialog: {
    button_accept: "Accept"
  },

  chat: {
    title: "Chat",
    as_user: "As",
    choose_name: "Choose a name",
    save_name: "Save name",
    name_too_long: "Name is too long",
    placeholder_input: "Write a message",
    button_reaction_title: "Send reaction",
    button_change_display_name_title: "Change display name",
    button_send_title: "Send message",
    status_connecting: "connecting",
    status_connected: "connected",
    status_error: "error",
    status_disconnected: "disconnected",
    no_messages_yet: "No chat messages yet.",
    error_failed_to_connect: "Failed to connect chat",
    error_not_connected: "Chat is not connected",
    error_failed_to_send: "Failed to send message",
    display_name_title: "Display name",
    display_name_placeholder: "Enter display name",
  },
}
export default locale_en
