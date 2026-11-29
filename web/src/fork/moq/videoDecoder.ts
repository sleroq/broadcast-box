export function createVideoDecoder(init: VideoDecoderInit, Decoder: typeof VideoDecoder = VideoDecoder) {
  let decoder: VideoDecoder | undefined;
  let config: VideoDecoderConfig;
  let state: CodecState = 'unconfigured';
  let retried = false;
  let waitingForKey = false;

  function release() {
    const previous = decoder;
    decoder = undefined;
    if (previous && previous.state !== 'closed') previous.close();
  }

  function fail(error: DOMException) {
    release();
    if (retried) {
      state = 'closed';
      init.error(error);
    } else {
      waitingForKey = true;
    }
  }

  function open() {
    const instance = new Decoder({
      output(frame) {
        if (decoder === instance) init.output(frame);
        else frame.close();
      },
      error(error) {
        if (decoder === instance) fail(error);
      },
    });
    decoder = instance;
    return instance;
  }

  open();

  return {
    configure(nextConfig: VideoDecoderConfig) {
      if (state === 'closed') return;
      config = nextConfig;
      state = 'configured';
      if (waitingForKey) return;
      try {
        decoder?.configure(retried ? { ...config, hardwareAcceleration: 'prefer-software' } : config);
      } catch (error) {
        fail(error instanceof DOMException ? error : new DOMException(String(error), 'EncodingError'));
      }
    },
    decode(chunk: EncodedVideoChunk) {
      if (state !== 'configured' || (waitingForKey && chunk.type !== 'key')) return;
      try {
        if (waitingForKey) {
          waitingForKey = false;
          retried = true;
          open().configure({ ...config, hardwareAcceleration: 'prefer-software' });
        }
        decoder?.decode(chunk);
      } catch (error) {
        fail(error instanceof DOMException ? error : new DOMException(String(error), 'EncodingError'));
      }
    },
    close() {
      state = 'closed';
      release();
    },
    get state() {
      return state;
    },
  };
}
