import { Mic, X, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface VoiceAccessibilityProps {
  open: boolean;
  onClose: () => void;
}

interface Message {
  type: "user" | "assistant";
  text: string;
}

export default function VoiceAccessibility({ open, onClose }: VoiceAccessibilityProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          type: "assistant",
          text: "Hello! I'm your farming assistant. Tap the microphone and speak to ask me anything about your farm, crops, or get advice.",
        },
      ]);
    }
  }, [open]);

  const handleVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);

    // Simulate voice recognition
    setTimeout(() => {
      const mockQueries = [
        "Ninahitaji msaada na mahindi yangu",
        "How do I treat pest on my maize?",
        "Show me my farms",
        "What's the weather like today?",
        "When should I harvest my tomatoes?",
      ];
      const userQuery = mockQueries[Math.floor(Math.random() * mockQueries.length)];

      setMessages((prev) => [...prev, { type: "user", text: userQuery }]);
      setIsListening(false);

      // Simulate AI response
      setTimeout(() => {
        const mockResponses = [
          "Based on your farm data, your maize is in the vegetative stage. I recommend applying NPK fertilizer and ensuring soil moisture is above 40%. Would you like me to add this as a task?",
          "For pest control on maize, I suggest using organic pesticides. Fall armyworm can be controlled with neem-based solutions. Check the Diagnosis tab for detailed treatment plans.",
          "You have 2 farms registered: Green Valley Farm in Nakuru with 3 crops, and Sunrise Farm in Kiambu with 2 crops. Which one would you like to manage?",
          "Today's weather shows clear skies with temperatures around 26°C. Rain is expected in 3 days, so plan your irrigation accordingly.",
          "Your tomatoes were planted 45 days ago. Based on the variety, you should harvest in 15-20 days when they turn fully red. I'll remind you when it's time!",
        ];
        const aiResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];

        setIsSpeaking(true);
        setMessages((prev) => [...prev, { type: "assistant", text: aiResponse }]);

        // Simulate speaking duration
        setTimeout(() => {
          setIsSpeaking(false);
        }, 3000);
      }, 1500);
    }, 2500);
  };

  if (!open) return null;

 return (
  <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
    <div className="bg-gradient-to-br from-blue-500 to-purple-600 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">

      {/* Header */}
      <div className="flex items-center justify-between p-5 text-white border-b border-white/20">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          <h3 className="font-bold text-lg">Farm Assistant</h3>
        </div>

        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.map((message, idx) => (
          <div
            key={idx}
            className={`flex ${
              message.type === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.type === "user"
                  ? "bg-white text-gray-900"
                  : "bg-white/20 text-white backdrop-blur-sm"
              }`}
            >
              <p className="text-sm">{message.text}</p>
            </div>
          </div>
        ))}

        {isListening && (
          <div className="flex justify-start">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200" />
                </div>

                <span className="text-white text-sm">
                  Listening...
                </span>
              </div>
            </div>
          </div>
        )}

        {isSpeaking && (
          <div className="flex justify-start">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-100" />
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-200" />
                </div>

                <span className="text-white text-sm">
                  Speaking...
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Voice Button */}
      <div className="p-5 border-t border-white/20">
        <div className="text-center mb-4">
          <p className="text-white text-sm">
            {isListening
              ? "Listening... Tap to stop"
              : "Tap to speak"}
          </p>
        </div>

        <button
          onClick={handleVoiceInput}
          disabled={isSpeaking}
          className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-2xl ${
            isListening
              ? "bg-red-500 hover:bg-red-600 animate-pulse scale-110"
              : isSpeaking
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-white hover:scale-110"
          }`}
        >
          <Mic
            className={`w-10 h-10 ${
              isListening || isSpeaking
                ? "text-white"
                : "text-blue-600"
            }`}
          />
        </button>
      </div>
    </div>
  </div>
);
}
