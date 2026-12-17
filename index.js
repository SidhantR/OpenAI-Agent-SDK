import 'dotenv/config'
import { Agent, run } from "@openai/agents";

const helloAgent = new Agent({
    name: 'Hello Agent',
    instructions: 'You are an agent that always say hello world with user name'
})

// run - default loop to run agent
run(helloAgent, 'Hey There my name is Sidhant singh')
.then(result => {
    console.log(result.finalOutput);
})