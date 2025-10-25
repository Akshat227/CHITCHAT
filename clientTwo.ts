import * as Ably from 'ably';
import { ChatClient } from '@ably/chat';

async function getStartedLate() {
  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey) {
    throw new Error('ABLY_API_KEY environment variable is required');
  }

  const realtimeClient = new Ably.Realtime({ key: apiKey, clientId: 'my-second-client' });
  const chatClient = new ChatClient(realtimeClient);

  const room = await chatClient.rooms.get('my-first-room');

  await room.attach();

  const { historyBeforeSubscribe } = room.messages.subscribe(() => {
    console.log('New message received');
  });


  const historicalMessages = await historyBeforeSubscribe({ limit: 10 });
    console.log(historicalMessages.items.map((message) => `${message.clientId}: ${message.text}`));

};

getStartedLate();
