import { greetingInfo, greetingVariables, maxMessageLength } from "./messages.js";
import { prepareGreeting } from "./send.js";
import { fetchGreeting, fetchGreetings, setGreetingChannel, setGreetingMessage, toggleGreeting } from "./settings.js";

export type { GreetingSettings } from "./settings.js";

export const greetings = {
    info: greetingInfo,
    variables: greetingVariables,
    maxMessageLength,
    fetchAll: fetchGreetings,
    fetch: fetchGreeting,
    prepare: prepareGreeting,
    toggle: toggleGreeting,
    setChannel: setGreetingChannel,
    setMessage: setGreetingMessage,
};
