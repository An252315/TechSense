# Working with Large Language Models

## Understanding Tokens and Context Windows

LLMs process text as tokens — subword units that may be whole words, parts of words, or punctuation. The context window determines how many tokens the model can process in a single request.

For example, GPT-4o has a context window of 128K tokens, while Claude 3.5 Sonnet supports up to 200K tokens. A typical English word is about 1.3 tokens.

## Prompt Engineering

A well-structured prompt improves model output quality. Use system prompts to set behavior and user prompts for specific tasks.

```python
import openai

response = openai.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are a helpful coding assistant."},
        {"role": "user", "content": "Write a Python function to reverse a linked list."}
    ],
    temperature=0.7
)
```

## Fine-Tuning vs RAG

Fine-tuning adapts a model to specific tasks by training on custom data. RAG (Retrieval-Augmented Generation) retrieves relevant documents at inference time and includes them in the prompt.

| Approach | Best for | Trade-off |
|----------|----------|-----------|
| Fine-tuning | Domain-specific style/format | Requires training data and compute |
| RAG | Knowledge-intensive tasks | Requires vector database infrastructure |

## Embeddings and Semantic Search

Embeddings convert text into numerical vectors that capture semantic meaning. Similar texts produce vectors close together in the embedding space.

```python
from openai import OpenAI

client = OpenAI()
response = client.embeddings.create(
    model="text-embedding-3-small",
    input="The quick brown fox jumps over the lazy dog."
)
vector = response.data[0].embedding  # 1536-dimensional vector
```

Store these vectors in a vector database like Pinecone, Weaviate, or Chroma for fast similarity search. At query time, embed the user's question and find the nearest document chunks.

## Inference Optimization

Reduce inference latency and cost with these techniques:
- Use smaller models for simpler tasks
- Cache frequent prompts
- Batch requests when possible
- Stream responses for better user experience

For more details, see the [OpenAI API documentation](https://platform.openai.com/docs).
