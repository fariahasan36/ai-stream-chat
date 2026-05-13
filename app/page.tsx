"use client";

import { useRef, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");

  const controllerRef = useRef<AbortController | null>(null);

  async function sendMessage() {
    setResponse("");

    const controller = new AbortController();

    controllerRef.current = controller;

    const res = await fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        message,
      }),

      signal: controller.signal,
    });

    const reader = res.body?.getReader();

    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader!.read();

      if (done) break;

      const chunk = decoder.decode(value);

      setResponse((prev) => prev + chunk);
    }
  }

  function stopStream() {
    controllerRef.current?.abort();
  }

  return (
    <main className="p-10 space-y-4">
      <h1 className="text-3xl font-bold">AI Streaming Chat</h1>

      <textarea
        className="border p-2 w-full"
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <div className="flex gap-4">
        <button onClick={sendMessage} className="bg-black text-white px-4 py-2">
          Send
        </button>

        <button
          onClick={stopStream}
          className="bg-red-500 text-white px-4 py-2"
        >
          Stop
        </button>
      </div>

      <div className="border p-4 min-h-[200px] whitespace-pre-wrap">
        {response}
      </div>
    </main>
  );
}
