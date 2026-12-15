import type { localeInterface } from "./localeInterface"

const locale_uk: localeInterface = {
  locale: "uk",
  navigation: {
    skip: "Перейти до вмісту",
    language: "Мова",
    theme: "Тема",
    browser_language: "Мова браузера",
    themes: {
      dark: "Темна",
      light: "Світла",
      system: "Системна",
      ocean: "Океан",
    },
    close: "Закрити",
  },
  frontpage: {
    obs: {
      title: "Трансляція через OBS",
      service: "В OBS відкрийте «Налаштування» → «Трансляція» та виберіть сервіс WHIP.",
      server: "Вставте цю адресу в поле «Сервер»:",
      token: "Введіть ключ трансляції в поле Bearer Token. Натисніть «ОК», а потім «Почати трансляцію».",
      copy: "Скопіювати адресу сервера",
      copied: "Скопійовано",
    },
    publish_subtitle: "Транслюйте екран або відео з камери через WebRTC.",
    publish_title: "Розпочати трансляцію",
    welcome: "Дивитися трансляцію",
    welcome_subtitle: "Дивіться прямі ефіри через MoQ або WebRTC.",

    toggle_watch: "Дивитися",
    toggle_stream: "Транслювати",

    stream_input_label: "Ключ трансляції",
    stream_input_placeholder_share: "Введіть ключ своєї трансляції",
    stream_input_placeholder_join: "Введіть ключ трансляції",

    stream_button_stream_start: "Налаштувати трансляцію",
    stream_button_stream_join: "Дивитися трансляцію",
  },

  available_streams: {
    title: "Зараз в ефірі",
    stream_join_message: "Виберіть трансляцію для перегляду",
    no_streams_message: "Зараз немає доступних трансляцій",
  },

  statistics: {
    start: "Початок",
    runtime: "Тривалість",
    title: "Статистика",
    no_statistics_available: "Статистика поки що недоступна",
    no_sessions: "Немає доступних сеансів",

    whep_sessions: "Сеанси WHEP",

    video: "Відео",
    video_tracks: "Відеодоріжки",
    video_track_not_available: "Немає відеодоріжок",
    video_bitrate: "Бітрейт",
    video_bitrate_total_out: "Вихідний бітрейт",

    audio: "Аудіо",
    audio_tracks: "Аудіодоріжки",
    audio_track_not_available: "Немає аудіодоріжок",

    button_watch_stream: "Дивитися трансляцію",

    rid: "RID",
    layer: "Шари",
    packets_received: "Отримано пакетів",
    packets_dropped: "Відкинуто пакетів",
    packets_written: "Записано пакетів",
    last_key_frame: "Останній ключовий кадр",
    timestamp: "Позначка часу",
    sequence_number: "Порядковий номер"
  },

  player_header: {
    error: "Помилка",
    success: "Успішно",
    warning: "Попередження",

    mediaAccessError_default: "Не вдалося отримати доступ до камери або мікрофона",
    mediaAccessError_noMediaDevices: "API MediaDevices недоступний. Для трансляції в Broadcast Box потрібен HTTPS.",
    mediaAccessError_notAllowedError: "Доступ до камери заборонено. Трансляція з камери неможлива.",
    mediaAccessError_notFoundError: "Камеру не знайдено або доступ до неї заблоковано.\nПеревірте налаштування камери й дозволи в браузері та системі.",

    connection_established: "Ви в ефірі. Посилання на трансляцію:",
    connection_disconnected: "З’єднання WebRTC перервано або не встановлено",
    connection_failed: "Не вдалося розпочати сеанс Broadcast Box",
    connection_has_packetloss: "Виявлено втрату пакетів WebRTC",

    publish_screen: "Показати екран або вікно",
    publish_webcam: "Транслювати з камери",

    button_end_stream: "Завершити трансляцію"
  },

  player_page: {
    cinema_mode_disable: "Вимкнути режим кінотеатру",
    cinema_mode_enable: "Увімкнути режим кінотеатру",

    modal_add_stream_title: "Додати трансляцію",
    modal_add_stream_message: "Введіть ключ, щоб одночасно дивитися ще одну трансляцію",
    modal_add_stream_placeholder: "Введіть ключ потрібної трансляції",
  },

  player: {
    play: "Відтворити",
    pause: "Пауза",
    mute: "Вимкнути звук",
    unmute: "Увімкнути звук",
    volume: "Гучність",
    retry: "Спробувати ще раз",
    go_live: "До прямого ефіру",
    chat: "Показати або приховати чат",
    close: "Закрити трансляцію",
    fullscreen: "На весь екран",
    exit_fullscreen: "Вийти з повноекранного режиму",
    switch_to: "Перемкнутися на",
    settings: "Налаштування та статистика MoQ",
    auto: "Авто",
    audio_layer: "Аудіошар",
    video_layer: "Відеошар",
    ms: "мс",
    fixed_delay: "Фіксована затримка",
    delay: "Затримка відтворення",
    reconnecting: "Відновлюємо з’єднання…",
    buffering: "Буферизація…",
    unsupported: "Відеокодек не підтримується",
    picture: "Картинка в картинці",
    message_is_not_online: "зараз не в ефірі",
    message_loading_video: "Завантаження відео",
    message_error: "Помилка",

    stream_status_offline: "Не в ефірі"
  },

  stream_status: {
    message_current_viewers: "Зараз дивляться"
  },

  profile_settings: {
    title: "Налаштування профілю",
    subTitle: "Налаштуйте профіль трансляції",

    toggle_stream_privacy_label: "Доступ до трансляції",
    toggle_stream_privacy_title_left: "Закритий",
    toggle_stream_privacy_title_right: "Відкритий",

    input_motd_label: "Повідомлення дня",
    button_save_label: "Зберегти"
  },

  admin_login: {
    login_input_dialog_title: "Вхід",
    login_input_dialog_message: "Введіть токен адміністратора для входу",
    login_input_dialog_placeholder: "Токен адміністратора",
    error_message_login_failed: "Не вдалося ввійти",

    button_login_text: "Увійти"
  },

  admin_page: {
    title: "Панель адміністратора",
    menu_api: "API",
    menu_logging: "Журналювання",
    menu_logout: "Вийти",
    menu_profiles: "Профілі",
    menu_settings: "Налаштування",
    menu_status: "Стан"
  },

  admin_page_api: {
    title: "Налаштування API",
    table_header_setting_name: "Параметр",
    table_header_value: "Значення"
  },

  admin_page_logging: {
    title: "Журналювання",
    table_header_setting_name: "Параметр",
    table_header_value: "Значення"
  },

  admin_page_profiles: {
    copy: "Скопіювати токен",
    reset: "Скинути токен",
    title: "Огляд профілів",

    add_profile_modal_title: "Додати профіль",
    add_profile_modal_message: "Введіть ключ, щоб додати нову трансляцію",
    add_profile_modal_placeholder: "Введіть ключ нової трансляції",

    remove_profile_modal_title: "Видалити профіль",
    remove_profile_modal_message: "Ви впевнені, що хочете видалити профіль",

    table_header_stream_key: "Ключ трансляції",
    table_header_is_public: "Відкритий доступ",
    table_header_motd: "Повідомлення дня",
    table_header_token: "Токен",

    button_add_profile: "Додати профіль",

    yes: "Так",
    no: "Ні"
  },

  admin_page_status_page: {
    title: "Стан трансляцій",

    table_header_stream_key: "Ключ трансляції",
    table_header_is_public: "Відкритий доступ",
    table_header_video_tracks: "Відеодоріжки",
    table_header_audio_tracks: "Аудіодоріжки",
    table_header_sessions: "Сеанси",
    table_header_total_packets: "Усього пакетів",

    yes: "так",
    no: "ні"
  },

  shared_component_card: {
    button_accept: "Підтвердити"
  },
  shared_component_text_input_modal: {
    button_accept: "Підтвердити"
  },
  shared_component_text_input_dialog: {
    button_accept: "Підтвердити"
  },

  chat: {
    title: "Чат",
    as_user: "Від імені",
    choose_name: "Виберіть ім’я",
    save_name: "Зберегти ім’я",
    name_too_long: "Задовге ім’я",
    placeholder_input: "Напишіть повідомлення",
    button_reaction_title: "Надіслати реакцію",
    button_change_display_name_title: "Змінити ім’я в чаті",
    button_send_title: "Надіслати повідомлення",
    status_connecting: "підключення",
    status_connected: "підключено",
    status_error: "помилка",
    status_disconnected: "відключено",
    no_messages_yet: "У чаті ще немає повідомлень.",
    error_failed_to_connect: "Не вдалося підключитися до чату",
    error_not_connected: "Немає підключення до чату",
    error_failed_to_send: "Не вдалося надіслати повідомлення",
    display_name_title: "Ім’я в чаті",
    display_name_placeholder: "Введіть ім’я",
  },
}
export default locale_uk
