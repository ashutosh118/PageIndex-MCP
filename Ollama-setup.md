# 🦙 Ollama Local LLM Setup Guide

## Why Ollama?

✅ **100% Free** - No API costs
✅ **Private** - Your data never leaves your machine  
✅ **Fast** - No network latency
✅ **Offline** - Works without internet
✅ **Multiple Models** - Choose from many open-source models

---

## Installation

### 1. Install Ollama

**Windows:**
Download from: https://ollama.com/download/windows

**macOS:**
```bash
brew install ollama
```

**Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Start Ollama Service

```bash
ollama serve
```

Leave this terminal running in the background.

### 3. Pull a Model

Open a new terminal and pull a model:

```bash
# Recommended: Llama 3.2 (3B params, fast and good quality)
ollama pull llama3.2

# Or other options:
ollama pull llama3.2:1b      # Smaller, faster (1B params)
ollama pull llama3.1:8b      # Larger, better quality (8B params)
ollama pull mistral          # Alternative model
ollama pull phi3             # Microsoft's small but powerful model
```

### 4. Update Your .env File

Your `.env` is already configured:
```properties
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
LLM_PROVIDER=ollama
```

---

## Available Models

| Model | Size | RAM Needed | Speed | Quality | Use Case |
|-------|------|------------|-------|---------|----------|
| **llama3.2:1b** | 1.3GB | 4GB | ⚡⚡⚡ | ⭐⭐⭐ | Quick answers |
| **llama3.2** (3B) | 2GB | 8GB | ⚡⚡ | ⭐⭐⭐⭐ | **Recommended** |
| **llama3.1:8b** | 4.7GB | 16GB | ⚡ | ⭐⭐⭐⭐⭐ | Best quality |
| **mistral** | 4.1GB | 16GB | ⚡ | ⭐⭐⭐⭐ | Alternative |
| **phi3** | 2.3GB | 8GB | ⚡⚡ | ⭐⭐⭐⭐ | Microsoft model |

---

## Usage

### Start Your RAG Application

1. **Make sure Ollama is running:**
   ```bash
   ollama serve
   ```

2. **Start your server:**
   ```bash
   .\run-server.bat
   ```

3. **Upload PDF and query!**
   - Go to http://localhost:3000
   - Upload your document
   - Ask questions

---

## Changing Models

### In .env file:
```properties
OLLAMA_MODEL=llama3.1:8b
```

### Available model tags:
```bash
# List all available models
ollama list

# Pull a specific model
ollama pull <model-name>

# Remove a model to save space
ollama rm <model-name>
```

---

## Performance Tips

### 1. **Choose the Right Model**
- **Fast laptop/desktop**: llama3.2 (3B) - best balance
- **Powerful workstation**: llama3.1:8b - best quality
- **Low RAM/older PC**: llama3.2:1b - still good

### 2. **GPU Acceleration**
Ollama automatically uses your GPU if available:
- **NVIDIA**: Uses CUDA
- **AMD**: Uses ROCm  
- **Apple Silicon**: Uses Metal

### 3. **Context Length**
Larger context = slower but more accurate. Adjust in ollama.ts:
```typescript
options: {
  num_ctx: 4096,  // Context window size
}
```

---

## Troubleshooting

### Error: "Cannot connect to Ollama"

**Solution 1:** Make sure Ollama is running
```bash
ollama serve
```

**Solution 2:** Check if running on different port
```bash
# In .env:
OLLAMA_BASE_URL=http://localhost:11434
```

**Solution 3:** Test connection
```bash
curl http://localhost:11434/api/tags
```

### Error: "Model not found"

**Solution:** Pull the model first
```bash
ollama pull llama3.2
```

### Slow responses

**Solutions:**
1. Use a smaller model (llama3.2:1b)
2. Reduce context window
3. Close other applications
4. Check if GPU is being used: `ollama ps`

---

## Comparing Providers

| Provider | Cost | Speed | Privacy | Quality | Setup |
|----------|------|-------|---------|---------|-------|
| **OpenAI** | $$$ | ⚡⚡⚡ | ❌ | ⭐⭐⭐⭐⭐ | Easy |
| **Anthropic** | $$$ | ⚡⚡ | ❌ | ⭐⭐⭐⭐⭐ | Easy |
| **Gemini** | $$ | ⚡⚡⚡ | ❌ | ⭐⭐⭐⭐ | Easy |
| **Ollama** | FREE | ⚡ | ✅ | ⭐⭐⭐⭐ | Medium |

---

## Advanced: Custom System Prompts

Edit `src/llm/ollama.ts` to customize the prompt:

```typescript
const prompt = `You are an expert analyst specialized in...`;
```

---

## Model Recommendations for RAG

### Best for Accuracy:
- `llama3.1:8b` - Most accurate answers
- `mistral` - Good alternative

### Best for Speed:
- `llama3.2` - Fast with good quality
- `phi3` - Microsoft's efficient model

### Best for Low Resources:
- `llama3.2:1b` - Minimal RAM usage
- Still provides decent answers

---

## Example: Switching Between Models

```bash
# Try different models and compare
ollama pull llama3.2
ollama pull llama3.1:8b
ollama pull mistral

# Update .env and restart server
LLM_PROVIDER=ollama
OLLAMA_MODEL=llama3.1:8b
```

---

## Next Steps

1. ✅ Install Ollama
2. ✅ Pull a model (`ollama pull llama3.2`)
3. ✅ Start Ollama service (`ollama serve`)
4. ✅ Your .env is already configured
5. ✅ Start your server (`.\run-server.bat`)
6. ✅ Test with queries!

---

## Resources

- **Ollama Website**: https://ollama.com/
- **Model Library**: https://ollama.com/library
- **GitHub**: https://github.com/ollama/ollama
- **Discord Community**: https://discord.gg/ollama

---

**🎉 Now you have a fully local, private, and free RAG system!**

No API keys, no costs, no data leaving your machine. Perfect for:
- Sensitive documents
- Development/testing
- Learning AI/ML
- Offline environments
- Cost-conscious projects
