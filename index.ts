import * as Ably from 'ably';
import { ChatClient } from '@ably/chat';
import type { ChatMessageEvent  } from '@ably/chat';

async function getStarted() {
  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey) {
    throw new Error('ABLY_API_KEY environment variable is required');
  }

  const realtimeClient = new Ably.Realtime({ key: apiKey, clientId: 'my-first-client' });

  const chatClient = new ChatClient(realtimeClient);

  chatClient.connection.onStatusChange((change) => console.log(`Connection status is currently ${change.current}!`));

  const room = await chatClient.rooms.get('my-first-room');

await room.attach();

room.messages.subscribe((messageEvent: ChatMessageEvent) => {
  console.log(`Received message: ${ messageEvent.message.text }`);
});

const myFirstMessage = await room.messages.send({ text: 'My first message!' });

const updatedMessage = myFirstMessage.copy({text: "My 2nd message! (edited)"})
await room.messages.update(myFirstMessage.serial, updatedMessage);

room.typing.subscribe((typingEvent) => {
  if (typingEvent.currentlyTyping.size === 0) {
    console.log('No one is currently typing');
  } else {
    console.log(`${Array.from(typingEvent.currentlyTyping).join(", ")} is typing`);
  }
});

await room.typing.keystroke()
// A client types
await room.typing.stop()
room.presence.subscribe((event) => {
  const {clientId, data} = event.member;
  console.log(`Event type: ${event.type} from  ${clientId} with the data ${JSON.stringify(data)}`)});

await room.presence.enter("I'm here!");

setTimeout( () => {
  room.presence.leave("I'm leaving!");
}, 3000);

room.reactions.subscribe((event) => {
  console.log(`${event.reaction.clientId}: ${ event.reaction.name } to that!`)
});

setTimeout(() => realtimeClient.close(), 10000);

};

getStarted();
