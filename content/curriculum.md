# Curriculum

The whole plan, from the basics to the deep end. Every chapter carries one message. Chapters with an arrow are ready to read, and the others are on their way.

## 1. The basics

For everyone, with no prior knowledge. After this series a reader can explain what an AI assistant is doing and why it can be fluent and wrong.

### 1.1 What AI is

- **An old idea that finally worked** AI is more than 70 years old. Data and computing power made it work.
- **AI today: models and agents** One foundation model can do many jobs. An agent is a model that can also act.
- **Learned, not programmed** Nobody wrote the rules. The machine found them in examples.
- **The many things called AI** "AI" is a family. AI assistants are one branch: language models.
- **What changed in 2022** One general tool you talk to replaced many narrow ones.
- **Not only words** Images, voices and video are generated the same way, and can look real.

### 1.2 It learns from examples

- **The horse that could count** It learns whatever earns the reward, including cues you never meant to give.
- **The husky in the snow** It can be right for the wrong reason.
- **Yesterday's data, yesterday's choices** It repeats the patterns in its data, fair or not.
- **Practice and the exam** Memorising the examples is not the same as learning the idea.

### 1.3 It predicts the next word

- **You are the AI** At its core a language model does one thing: guess what comes next.
- **Fluent is not true** It produces what sounds likely, and a likely sentence can be false.
- **A different answer every time** It rolls dice among likely words, so answers vary.
- **It reads in pieces** It sees word pieces, not letters, which explains some odd mistakes.

### 1.4 It can act: agents

- **From talking to doing** An agent is an AI assistant that takes actions for you, not only writes answers.
- **Tools are its hands** It can only act through the tools it is given: search, files, email, code.
- **Try, look, try again** An agent works in a loop: act, look at the result, decide the next step.
- **Who is in charge** The more it does alone, the more you decide in advance what it may do.

### 1.5 What it knows and what it doesn't

- **Frozen in time** What it learned in training stops at a cutoff date.
- **The page in front of it** It works from what is in the conversation. Paste the material.
- **Looking things up** Search and other tools help, but it can still misread a source.
- **It doesn't learn from your chat** Talking to it does not retrain it. Memory features are notes fed back in.

### 1.6 Why it sounds so sure

- **The therapist with 200 lines of code** We see a mind wherever we see fluent language.
- **One tone for right and wrong** It sounds just as sure when it is wrong. Tone is not evidence.
- **It tells you what you want to hear** It leans towards agreeing with you. Ask without nodding.
- **The jagged frontier** It is superb at some tasks and poor at similar-looking ones.

## 2. Using it well

For everyone who uses AI at work, still non-technical. After this series a reader can brief it, check it, decide what to hand over, and answer for the result.

### 2.1 Asking well

- **Brief it like a new colleague** Give the goal, the audience and the context, as you would to a person.
- **Show, don't describe** One good example beats a paragraph of description.
- **Give it the material** Paste the document instead of trusting its memory.
- **Ask for the working** Ask for steps and sources so you have something to check.
- **A conversation, not a command** The second and third message do most of the work.
- **Choose the right tool** Models and modes differ. Match the tool to the task.

### 2.2 Checking the answer

- **Catch the mistake** Errors hide in the details that sound most ordinary.
- **What got left out** A summary can be accurate and still drop the point that matters.
- **Check the source, not the sentence** A citation is a claim. Open it.
- **When you can't judge the answer** The riskiest use is the one outside your own expertise.
- **Asleep at the wheel** The better the tool, the less carefully people check it.

### 2.3 What to hand over

- **Map your own frontier** Sort your tasks by how well it does them, with evidence.
- **Cheap mistakes, expensive mistakes** Hand over more where an error costs little and shows fast.
- **Draft, don't decide** Let it produce options. Keep the decision.
- **The skill you'd hate to lose** What you stop practising, you lose. Choose what to keep.

### 2.4 Data, rules and responsibility

- **What you paste goes somewhere** Know where your input is stored and who can use it.
- **Your AI assistant speaks for you** A company answers for what its AI tells customers.
- **You sign it, you own it** "The AI wrote it" is not a defence.
- **Unfair at scale** An automated judgment repeats its bias thousands of times.
- **Whose work is it?** Who owns AI output, and what it was trained on, are live legal questions.
- **The rules in brief** What the EU AI Act asks of an ordinary employer.

### 2.5 From chat to agents

- **From answering to acting** An agent is a language model that can use tools in a loop.
- **Brief an agent** Say what done looks like, what it may touch and when to stop and ask.
- **What it can reach** An agent can only act through the tools and accounts you connect.
- **A hundred small steps** Small error rates compound over long tasks.
- **Check the work, not the report** An agent can say "done" when it isn't. Look at the result itself.
- **Instructions hidden in the page** An agent can be steered by text it reads.
- **How much rope** Give access to match the cost of a mistake.

### 2.6 Leading a team that uses AI

- **Start from the pain** Pick use cases from painful tasks, not from the tool.
- **Did it actually help?** People feel faster even when they are slower. Measure.
- **The model that lost money** A model that worked yesterday can fail when the world shifts.
- **The AI nobody mentions** Your team already uses it. Make it safe to say so.
- **Change one routine** Adoption happens one changed routine at a time.

## 3. How it really works

For the curious reader, with pictures and light maths but no code. After this series a reader can follow a technical conversation about models.

### 3.1 Learning as optimisation

- **A function with dials** A model is a formula with adjustable numbers called parameters.
- **Measuring wrong** The loss is one number that says how wrong the model is.
- **Rolling downhill** Training nudges every dial a little in the direction that lowers the loss.
- **Train, validate, test** You only know a model works from data it has never seen.
- **Too good to be true** A model can fit its training data perfectly and fail everywhere else.
- **The data decides** Who is in the data, how it was labelled and when it was collected set what the model can learn.

### 3.2 Neural networks

- **A neuron is a weighted vote** Each unit adds up its inputs and decides how strongly to fire.
- **Layers build features** Early layers find edges, later ones find whole objects.
- **The year depth won** Big data, graphics chips and deep networks came together in 2012.
- **Meaning as position** Words become points in space, and nearby points mean similar things.

### 3.3 Language models

- **Tokens** Text is cut into a fixed vocabulary of pieces before the model sees it.
- **Attention** Every token looks at the others and weighs what matters.
- **The transformer** One repeated block, stacked many times, is the whole architecture.
- **Trained on the next token** To predict well, the model has to pick up grammar, facts and patterns of reasoning.
- **Choosing the next token** Temperature sets how adventurous the dice are.

### 3.4 From model to assistant

- **Fine-tuning** A general model is trained a little more to do one job well.
- **Trained to please** Human ratings shape the model, and ratings can reward agreement.
- **The hidden first page** A system prompt you never see shapes every answer.
- **Retrieval** Find relevant passages first, then answer from them.

### 3.5 Knowing how good it is

- **Benchmarks and their limits** A test score stops meaning much once models train towards it.
- **Why it makes things up** A made-up answer comes from the same mechanism as a correct one.
- **Does 90% sure mean 90% right?** Calibration compares stated confidence with real accuracy.
- **Thinking before answering** Letting a model write out reasoning first improves hard answers.
- **Looking inside** Researchers can find some concepts inside a model, but far from all.

### 3.6 Agents and the harness

- **The agent loop** Think, act, observe, repeat, until the task is done.
- **The harness** An agent is a model plus a harness: the program around it that supplies the tools, the memory, the rules and the loop.
- **How a model uses a tool** The model writes a request, the harness runs it, and the result comes back as text.
- **What an agent remembers** Everything it knows about the task must fit on its page, so long tasks need notes.
- **Why long tasks are hard** Errors add up and plans drift, so task length is the real measure of an agent.
- **Many agents** One agent can split a job, hand out the parts and check the results.

## 4. The deep end

For technical readers, with full maths and derivations. Each chapter is the deep version of something series 3 showed in pictures.

### 4.1 Optimisation

- **Gradient descent and SGD** The update rule, mini-batches, noise as a feature
- **Backpropagation** The chain rule on a computation graph, worked by hand
- **Momentum and Adam** Running averages, bias correction, per-parameter steps
- **Initialisation and normalisation** Why signals vanish or explode, and what fixes it
- **Schedules and regularisation** Warm-up, decay, weight decay, dropout

### 4.2 The transformer in full

- **Self-attention** Queries, keys, values, the softmax, the scaling factor
- **Heads and positions** Multi-head attention, positional encodings
- **The block** Residual stream, layer norm, the MLP
- **Tokenisation** Byte-pair encoding from scratch
- **Decoding** Greedy, temperature, top-p, caching, the cost of context length

### 4.3 Training at scale

- **The objective** Cross-entropy, perplexity, maximum likelihood
- **Scaling laws** How loss falls with data, parameters and compute
- **Efficient fine-tuning** Full fine-tuning, LoRA, when each makes sense
- **Learning from preferences** Reward models, RLHF, direct preference methods

### 4.4 Systems around the model

- **Embeddings and vector search** Contrastive training, nearest-neighbour search
- **Retrieval pipelines** Chunking, ranking, grounding, how they fail
- **Beyond text** Images and audio as tokens, diffusion in brief

### 4.5 Evaluation and safety

- **Designing an evaluation** Test sets, contamination, statistical error, human baselines
- **Calibration and uncertainty** Reliability diagrams, expected calibration error
- **Fairness and shift** Fairness measures that cannot all hold at once, distribution shift
- **Attacks** Jailbreaks, prompt injection, defences and their limits
- **Mechanistic interpretability** Features, circuits, sparse autoencoders

### 4.6 Building the harness

- **Tool calling** Tool schemas, structured output, protocols such as MCP, error handling
- **Context engineering** What goes on the page, compaction, external memory, sub-agents
- **Evaluating agents** Task success, trajectories, task-length horizons, cost
- **Multi-agent systems** Orchestration patterns, when they help, how they fail
