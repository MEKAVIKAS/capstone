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
        "hello": "Greetings. I am an AI trained by OpenAI. How can I assist you with your professional queries today?",
        "react": "React is a JavaScript library for building user interfaces based on UI components. It is maintained by Meta and a community of individual developers."
      }
    },
    "Gemini": {
      "prefix": "Google Gemini:",
      "style": "Creative and helpful.",
      "kb": {
        "what is ai": "Think of AI as a digital brain! 🧠 It's all about teaching computers to think, learn, and even solve complex problems just like people do, only much faster!",
        "how to code": "Coding is like learning a new language to talk to robots! 🤖 Start by playing with interactive tutorials and build something fun—it's the best way to learn!",
        "hello": "Hi there! I'm Gemini, your friendly AI companion. I'm excited to help you explore your questions!",
        "react": "React is an amazing tool that developers use to build beautiful websites! It helps you create reusable pieces called 'components' to make coding easier."
      }
    },
    "Groq": {
      "prefix": "Groq (Llama 3):",
      "style": "Technical and ultra-fast.",
      "kb": {
        "what is ai": "[LATENCY: 5ms] AI is computational intelligence. It employs algorithms and neural networks to process data and output results at scale.",
        "how to code": "[LATENCY: 8ms] Coding is the execution of logic via syntax. Protocol: Select a high-performance stack, implement algorithms, and optimize for runtime efficiency.",
        "hello": "[CONNECTED] Groq LPU initialized. I am optimized for high-speed inference. State your request.",
        "react": "React is a declarative, component-based library for JS. Optimization tip: Use memoization and virtual DOM diffing to maximize render performance."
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
