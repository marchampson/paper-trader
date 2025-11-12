type MessageHandler = (data: any) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private clientId: string;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectInterval: number = 3000;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private subscribedSymbols: Set<string> = new Set();

  constructor() {
    this.clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  connect() {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
    console.log(`[WebSocket] Connecting to ${wsUrl}/ws/${this.clientId}`);

    try {
      this.ws = new WebSocket(`${wsUrl}/ws/${this.clientId}`);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        console.log(`[WebSocket] Queued symbols:`, Array.from(this.subscribedSymbols));
        this.reconnectAttempts = 0;

        // Resubscribe to symbols after reconnection
        if (this.subscribedSymbols.size > 0) {
          console.log(`📊 Resubscribing to ${this.subscribedSymbols.size} symbols...`);
          this.subscribedSymbols.forEach(symbol => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
              this.ws.send(JSON.stringify({
                type: 'subscribe',
                symbol: symbol,
              }));
              console.log(`📊 Subscribed to ${symbol}`);
            }
          });
        } else {
          console.log(`[WebSocket] No symbols queued for subscription`);
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'quote_update') {
            console.log(`📈 Quote update:`, data.data.symbol, data.data.price);
          }
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.reconnect();
      };
    } catch (error) {
      console.error('Error connecting WebSocket:', error);
      this.reconnect();
    }
  }

  private reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
      setTimeout(() => this.connect(), this.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  subscribeToSymbol(symbol: string) {
    console.log(`[WebSocket] subscribeToSymbol called for ${symbol}`);
    console.log(`[WebSocket] Current WS state:`, this.ws ? this.ws.readyState : 'null');
    console.log(`[WebSocket] ReadyState.OPEN =`, typeof WebSocket !== 'undefined' ? WebSocket.OPEN : 'N/A');

    this.subscribedSymbols.add(symbol);

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        symbol: symbol,
      }));
      console.log(`📊 Subscribed to ${symbol}`);
    } else {
      console.log(`📊 Queued subscription to ${symbol} (WebSocket not ready)`);
      // Will auto-subscribe when connection opens (see onopen handler)
    }
  }

  unsubscribeFromSymbol(symbol: string) {
    console.log(`[WebSocket] unsubscribeFromSymbol called for ${symbol}`);

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'unsubscribe',
        symbol: symbol,
      }));
      console.log(`📊 Unsubscribed from ${symbol}`);
    }

    // Always remove from the set, regardless of connection state
    // This prevents automatic resubscription on reconnect
    this.subscribedSymbols.delete(symbol);
    console.log(`[WebSocket] Removed ${symbol} from subscribedSymbols. Remaining:`, Array.from(this.subscribedSymbols));
  }

  on(event: string, handler: MessageHandler) {
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, []);
    }
    this.messageHandlers.get(event)?.push(handler);
  }

  off(event: string, handler: MessageHandler) {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private handleMessage(data: any) {
    const handlers = this.messageHandlers.get(data.type);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Singleton instance
const wsClient = new WebSocketClient();

export default wsClient;
