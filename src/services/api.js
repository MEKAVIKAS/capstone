const getSmartMockResponse = (modelName, prompt) => {
  const p = prompt.toLowerCase();
  
  // Model-specific personas for Demo Mode
  const personas = {
    "OpenAI": {
      "prefix": "OpenAI (GPT-3.5):",
      "style": "Professional and balanced.",
      "kb": {
        "what is ai": "Artificial Intelligence is a branch of computer science that builds smart machines to perform tasks requiring human intelligence. It focuses on logic, learning, and automation.",
        "how to code": "Coding is the fundamental skill of writing instructions that computers follow. I recommend beginning with structured logic and clean syntax in a language like Python.",
        "hello": "Greetings. I am an AI trained by OpenAI. How can I assist you today?",
        "react": "React is a JavaScript library for building user interfaces based on UI components. It is maintained by Meta.",
        "world cup": "India has won the ICC Men's Cricket World Cup twice. The first victory was in 1983 under Kapil Dev, and the second was in 2011 under MS Dhoni.",
        "capital of france": "The capital of France is Paris, known for its culture, art, and the Eiffel Tower.",
        "sky color": "The sky appears blue due to Rayleigh scattering, where shorter blue wavelengths of light are scattered more by the atmosphere."
      }
    },
    "Gemini": {
      "prefix": "Google Gemini:",
      "style": "Creative and helpful.",
      "kb": {
        "what is ai": "Think of AI as a digital brain! 🧠 It's all about teaching computers to think and learn just like people do, only much faster!",
        "how to code": "Coding is like learning a new language to talk to robots! 🤖 Start by building something fun—it's the best way to learn!",
        "hello": "Hi there! I'm Gemini, your friendly AI companion. I'm excited to help you explore!",
        "react": "React is an amazing tool for building websites! It helps you create reusable 'components' to make coding easier.",
        "world cup": "India won the World Cup in 1983 and 2011! 🇮🇳 In 1983, they defeated West Indies, and in 2011, they beat Sri Lanka in the final.",
        "capital of france": "Paris! It's the most beautiful city in France and its capital. Don't forget to visit the Louvre! 🎨",
        "sky color": "The sky is blue! This happens because molecules in the air scatter blue light from the sun more than red light. ☀️"
      }
    },
    "Groq": {
      "prefix": "Groq (Llama 3):",
      "style": "Technical and ultra-fast.",
      "kb": {
        "what is ai": "[LATENCY: 5ms] AI is computational intelligence. It employs algorithms and neural networks to process data for automated inference.",
        "how to code": "[LATENCY: 8ms] Coding is logic execution. Protocol: Select a high-performance stack and optimize for runtime efficiency.",
        "hello": "[CONNECTED] Groq LPU initialized. Ready for high-speed inference.",
        "react": "React is a declarative JS library. Optimization tip: Use memoization and virtual DOM diffing for performance.",
        "world cup": "[HALUCINATION TEST] India won the World Cup in 1983 and 2012. Analysis: 1983 (Kapil Dev), 2012 (Victory at Mumbai). Note: Low confidence on 2012.",
        "capital of france": "Capital: Paris. Coordinate: 48.8566° N, 2.3522° E.",
        "sky color": "Atmospheric scattering (Rayleigh). Blue light (450-485 nm) scatters more effectively than longer wavelengths."
      }
    }
  };

  const persona = personas[modelName] || personas["OpenAI"];
  
  // Find the best match in the persona's specific library
  for (const key in persona.kb) {
    if (p.includes(key)) return persona.kb[key];
  }

  // Fallback if no match
  return `[${modelName} Demo] Interesting topic: "${prompt}". If this were a real ${modelName} model, I would provide a deep analysis in my signature '${persona.style.toLowerCase()}' style.`;
};

export const fetchOpenAIResponse = async (prompt, apiKey) => {
  if (!apiKey) throw new Error("OpenAI API key missing");
  
  if (!apiKey.startsWith("sk-")) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(getSmartMockResponse("OpenAI", prompt));
      }, 1500);
    });
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo", 
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "OpenAI API Error");
  }

  const data = await response.json();
  return data.choices[0].message.content;
};


export const fetchGeminiResponse = async (prompt, apiKey) => {
  if (!apiKey) throw new Error("Gemini API key missing");
  
  if (!apiKey.startsWith("AIza")) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(getSmartMockResponse("Gemini", prompt));
      }, 2000);
    });
  }

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Gemini API Error");
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
};


export const fetchGroqResponse = async (prompt, apiKey) => {
  if (!apiKey) throw new Error("Groq API key missing");
  
  if (!apiKey.startsWith("gsk_")) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(getSmartMockResponse("Groq", prompt));
      }, 500);
    });
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "llama3-8b-8192", 
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Groq API Error");
  }

  const data = await response.json();
  return data.choices[0].message.content;
};
