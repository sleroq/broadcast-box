import type { localeInterface } from "./localeInterface"

const locale_ru: localeInterface = {
  locale: "ru",
  navigation: {
    skip: "Перейти к содержимому",
    language: "Язык",
    theme: "Тема",
    browser_language: "Язык браузера",
    themes: {
      dark: "Тёмная",
      light: "Светлая",
      system: "Системная",
      ocean: "Океан",
    },
    close: "Закрыть",
  },
  frontpage: {
    obs: {
      title: "Трансляция через OBS",
      service: "В OBS откройте «Настройки» → «Трансляция» и выберите сервис WHIP.",
      server: "Вставьте этот адрес в поле «Сервер»:",
      token: "Введите ключ трансляции в поле Bearer Token. Нажмите «ОК», затем «Начать трансляцию».",
      copy: "Скопировать адрес сервера",
      copied: "Скопировано",
    },
    publish_subtitle: "Транслируйте экран или видео с камеры через WebRTC.",
    publish_title: "Начать трансляцию",
    welcome: "Смотреть трансляцию",
    welcome_subtitle: "Смотрите прямые эфиры через MoQ или WebRTC.",

    toggle_watch: "Смотреть",
    toggle_stream: "Транслировать",

    stream_input_label: "Ключ трансляции",
    stream_input_placeholder_share: "Введите ключ своей трансляции",
    stream_input_placeholder_join: "Введите ключ трансляции",

    stream_button_stream_start: "Настроить трансляцию",
    stream_button_stream_join: "Смотреть трансляцию",
  },

  available_streams: {
    title: "Сейчас в эфире",
    stream_join_message: "Выберите трансляцию для просмотра",
    no_streams_message: "Сейчас нет доступных трансляций",
  },

  statistics: {
    start: "Начало",
    runtime: "Длительность",
    title: "Статистика",
    no_statistics_available: "Статистика пока недоступна",
    no_sessions: "Нет доступных сеансов",

    whep_sessions: "Сеансы WHEP",

    video: "Видео",
    video_tracks: "Видеодорожки",
    video_track_not_available: "Нет видеодорожек",
    video_bitrate: "Битрейт",
    video_bitrate_total_out: "Исходящий битрейт",

    audio: "Аудио",
    audio_tracks: "Аудиодорожки",
    audio_track_not_available: "Нет аудиодорожек",

    button_watch_stream: "Смотреть трансляцию",

    rid: "RID",
    layer: "Слои",
    packets_received: "Получено пакетов",
    packets_dropped: "Отброшено пакетов",
    packets_written: "Записано пакетов",
    last_key_frame: "Последний ключевой кадр",
    timestamp: "Метка времени",
    sequence_number: "Порядковый номер"
  },

  player_header: {
    error: "Ошибка",
    success: "Успешно",
    warning: "Предупреждение",

    mediaAccessError_default: "Не удалось получить доступ к камере или микрофону",
    mediaAccessError_noMediaDevices: "API MediaDevices недоступен. Для трансляции в Broadcast Box нужен HTTPS.",
    mediaAccessError_notAllowedError: "Доступ к камере запрещён. Трансляция с камеры невозможна.",
    mediaAccessError_notFoundError: "Камера не найдена или доступ к ней заблокирован.\nПроверьте настройки камеры и разрешения в браузере и системе.",

    connection_established: "Вы в эфире. Ссылка на трансляцию:",
    connection_disconnected: "Соединение WebRTC прервано или не установлено",
    connection_failed: "Не удалось начать сеанс Broadcast Box",
    connection_has_packetloss: "Обнаружена потеря пакетов WebRTC",

    publish_screen: "Показать экран или окно",
    publish_webcam: "Транслировать с камеры",

    button_end_stream: "Завершить трансляцию"
  },

  player_page: {
    cinema_mode_disable: "Выключить режим кинотеатра",
    cinema_mode_enable: "Включить режим кинотеатра",

    modal_add_stream_title: "Добавить трансляцию",
    modal_add_stream_message: "Введите ключ, чтобы смотреть ещё одну трансляцию одновременно",
    modal_add_stream_placeholder: "Введите ключ нужной трансляции",
  },

  player: {
    play: "Воспроизвести",
    pause: "Пауза",
    mute: "Выключить звук",
    unmute: "Включить звук",
    volume: "Громкость",
    retry: "Повторить попытку",
    go_live: "К прямому эфиру",
    chat: "Показать или скрыть чат",
    close: "Закрыть трансляцию",
    fullscreen: "На весь экран",
    exit_fullscreen: "Выйти из полноэкранного режима",
    switch_to: "Переключиться на",
    settings: "Настройки и статистика MoQ",
    auto: "Авто",
    audio_layer: "Аудиослой",
    video_layer: "Видеослой",
    ms: "мс",
    fixed_delay: "Фиксированная задержка",
    delay: "Задержка воспроизведения",
    reconnecting: "Восстанавливаем соединение…",
    buffering: "Буферизация…",
    unsupported: "Видеокодек не поддерживается",
    picture: "Картинка в картинке",
    message_is_not_online: "сейчас не в эфире",
    message_loading_video: "Загрузка видео",
    message_error: "Ошибка",

    stream_status_offline: "Не в эфире"
  },

  stream_status: {
    message_current_viewers: "Сейчас смотрят"
  },

  profile_settings: {
    title: "Настройки профиля",
    subTitle: "Настройте профиль трансляции",

    toggle_stream_privacy_label: "Доступ к трансляции",
    toggle_stream_privacy_title_left: "Закрытый",
    toggle_stream_privacy_title_right: "Открытый",

    input_motd_label: "Сообщение дня",
    button_save_label: "Сохранить"
  },

  admin_login: {
    login_input_dialog_title: "Вход",
    login_input_dialog_message: "Введите токен администратора для входа",
    login_input_dialog_placeholder: "Токен администратора",
    error_message_login_failed: "Не удалось войти",

    button_login_text: "Войти"
  },

  admin_page: {
    title: "Панель администратора",
    menu_api: "API",
    menu_logging: "Журналирование",
    menu_logout: "Выйти",
    menu_profiles: "Профили",
    menu_settings: "Настройки",
    menu_status: "Состояние"
  },

  admin_page_api: {
    title: "Настройки API",
    table_header_setting_name: "Параметр",
    table_header_value: "Значение"
  },

  admin_page_logging: {
    title: "Журналирование",
    table_header_setting_name: "Параметр",
    table_header_value: "Значение"
  },

  admin_page_profiles: {
    copy: "Скопировать токен",
    reset: "Сбросить токен",
    title: "Обзор профилей",

    add_profile_modal_title: "Добавить профиль",
    add_profile_modal_message: "Введите ключ, чтобы добавить новую трансляцию",
    add_profile_modal_placeholder: "Введите ключ новой трансляции",

    remove_profile_modal_title: "Удалить профиль",
    remove_profile_modal_message: "Вы уверены, что хотите удалить профиль",

    table_header_stream_key: "Ключ трансляции",
    table_header_is_public: "Открытый доступ",
    table_header_motd: "Сообщение дня",
    table_header_token: "Токен",

    button_add_profile: "Добавить профиль",

    yes: "Да",
    no: "Нет"
  },

  admin_page_status_page: {
    title: "Состояние трансляций",

    table_header_stream_key: "Ключ трансляции",
    table_header_is_public: "Открытый доступ",
    table_header_video_tracks: "Видеодорожки",
    table_header_audio_tracks: "Аудиодорожки",
    table_header_sessions: "Сеансы",
    table_header_total_packets: "Всего пакетов",

    yes: "да",
    no: "нет"
  },

  shared_component_card: {
    button_accept: "Подтвердить"
  },
  shared_component_text_input_modal: {
    button_accept: "Подтвердить"
  },
  shared_component_text_input_dialog: {
    button_accept: "Подтвердить"
  },

  chat: {
    title: "Чат",
    as_user: "От имени",
    choose_name: "Выберите имя",
    save_name: "Сохранить имя",
    name_too_long: "Слишком длинное имя",
    placeholder_input: "Напишите сообщение",
    button_reaction_title: "Отправить реакцию",
    button_change_display_name_title: "Изменить имя в чате",
    button_send_title: "Отправить сообщение",
    status_connecting: "подключение",
    status_connected: "подключено",
    status_error: "ошибка",
    status_disconnected: "отключено",
    no_messages_yet: "В чате пока нет сообщений.",
    error_failed_to_connect: "Не удалось подключиться к чату",
    error_not_connected: "Нет подключения к чату",
    error_failed_to_send: "Не удалось отправить сообщение",
    display_name_title: "Имя в чате",
    display_name_placeholder: "Введите имя",
  },
}
export default locale_ru
