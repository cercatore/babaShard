given the openai assistant docs
OpenAI-Beta: assistants=v1
, for example 
const assistant = await openai.beta.assistants.retrieve({
  id : idAss
  
});
or this
const assistant = await openai.beta.assistants.create({
  instructions: "You are a personal math tutor. When asked a math question, write and run code to answer the question.",
  model: "gpt-4-1106-preview",
  tools: [{"type": "code_interpreter"}],
  name: "geniuz",
  Id:assistant
});

console.log tell a way to retrieve assistants