"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { MessageSquare, X, Send, Bot, User, HelpCircle } from "lucide-react";

export default function Chatbot() {
  const { isChatOpen, toggleChat, chatMessages, addChatMessage } = useAppStore();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    addChatMessage({
      sender: "user",
      text,
      timestamp: new Date(),
    });
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      
      // Delay response slightly for realistic typing effect
      setTimeout(() => {
        setIsTyping(false);
        addChatMessage({
          sender: "bot",
          text: data.reply || "Sorry, I encountered an issue. Can you repeat that?",
          timestamp: new Date(),
        });
      }, 600);
    } catch (e) {
      setIsTyping(false);
      addChatMessage({
        sender: "bot",
        text: "Could not reach AI services. Please try again.",
        timestamp: new Date(),
      });
    }
  };

  const quickQuestions = [
    "How does the escrow wallet work?",
    "Is there a platform fee?",
    "How do you prevent fraud?",
    "Can I download tax receipts?",
  ];

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* Floating Action Button */}
      <button
        onClick={toggleChat}
        className="w-14 h-14 bg-primary hover:bg-primary/95 text-white rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-105"
      >
        {isChatOpen ? <X className="w-6 h-6 animate-spin-once" /> : <MessageSquare className="w-6 h-6 animate-pulse-slow" />}
      </button>

      {/* Expandable Chat Drawer */}
      {isChatOpen && (
        <div className="absolute bottom-16 left-0 w-[350px] md:w-[380px] h-[500px] bg-card text-foreground rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden transition-all duration-300 scale-in">
          {/* Header */}
          <div className="bg-primary p-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="w-6 h-6 text-accent" />
              <div>
                <h4 className="font-semibold text-sm">DONATO AI Assistant</h4>
                <p className="text-xs text-white/80">Online | Operational</p>
              </div>
            </div>
            <button onClick={toggleChat} className="hover:opacity-75">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="grow p-4 overflow-y-auto space-y-4">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2 ${
                  msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                    msg.sender === "user" ? "bg-secondary text-white" : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary" />}
                </div>
                <div
                  className={`max-w-[75%] rounded-2xl p-3 text-sm shadow-sm ${
                    msg.sender === "user"
                      ? "bg-secondary text-white rounded-tr-none"
                      : "bg-muted text-foreground rounded-tl-none border border-border"
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex items-start space-x-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border">
                  <Bot className="w-4 h-4 text-primary animate-bounce" />
                </div>
                <div className="bg-muted text-foreground rounded-2xl rounded-tl-none p-3 text-sm border border-border flex items-center space-x-1">
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100"></span>
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200"></span>
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            )}
          </div>

          {/* Quick suggestions pills */}
          <div className="p-3 bg-muted/30 border-t border-border space-y-1.5">
            <p className="text-xs text-muted-foreground flex items-center font-medium">
              <HelpCircle className="w-3.5 h-3.5 mr-1" /> Quick questions:
            </p>
            <div className="flex flex-wrap gap-1">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="text-xs bg-card hover:bg-muted text-foreground border border-border py-1 px-2.5 rounded-full transition-all duration-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-border bg-card flex items-center space-x-2">
            <input
              type="text"
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
              className="grow bg-muted text-foreground text-sm border border-border rounded-xl px-3.5 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={() => handleSend(input)}
              className="p-2.5 bg-primary hover:bg-primary/95 text-white rounded-xl transition-all duration-200 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
