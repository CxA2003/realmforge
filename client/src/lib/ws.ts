export type WsEventHandler = (type: string, payload: unknown) => void;

export function connectCampaignSocket(
  campaignId: string,
  token: string,
  onEvent: WsEventHandler,
  onStatus?: (connected: boolean) => void,
): () => void {
  let closed = false;
  let ws: WebSocket | null = null;
  let retryTimer: number | undefined;
  let pingTimer: number | undefined;

  const connect = () => {
    if (closed) return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws?campaignId=${encodeURIComponent(
      campaignId,
    )}&token=${encodeURIComponent(token)}`;

    ws = new WebSocket(url);

    ws.onopen = () => {
      onStatus?.(true);
      pingTimer = window.setInterval(() => {
        if (ws?.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 25000);
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data) as { type: string; payload: unknown };
        if (msg.type && msg.type !== 'pong') {
          onEvent(msg.type, msg.payload);
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => {
      onStatus?.(false);
      if (pingTimer) window.clearInterval(pingTimer);
      if (!closed) {
        retryTimer = window.setTimeout(connect, 2200);
      }
    };

    ws.onerror = () => {
      ws?.close();
    };
  };

  connect();

  return () => {
    closed = true;
    if (pingTimer) window.clearInterval(pingTimer);
    if (retryTimer) window.clearTimeout(retryTimer);
    ws?.close();
  };
}
