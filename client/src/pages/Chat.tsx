import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Chat() {
  const [, params] = useRoute("/chat/:roomId");
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const roomId = params?.roomId;

  // Redirect if not authenticated or no room ID
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    
    if (!roomId) {
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, roomId, setLocation, toast]);

  const { data: room } = useQuery({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
  });

  const { data: initialMessages = [] } = useQuery({
    queryKey: ["/api/rooms", roomId, "messages"],
    enabled: !!roomId,
  });

  const joinRoomMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/rooms/${roomId}/join`);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to join room",
        variant: "destructive",
      });
    },
  });

  // Initialize messages from API
  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages.reverse()); // Reverse to show newest at bottom
    }
  }, [initialMessages]);

  // WebSocket connection
  useEffect(() => {
    if (!user || !roomId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected");
      // Join room
      socket.send(JSON.stringify({
        type: "join_room",
        roomId,
        userId: user.id,
      }));
      
      // Join room via API as well
      joinRoomMutation.mutate();
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === "new_message") {
        setMessages(prev => [...prev, data.message]);
      } else if (data.type === "user_joined") {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          content: `${data.userId} has entered`,
          messageType: "system",
          createdAt: data.timestamp,
        }]);
      } else if (data.type === "user_left") {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          content: `${data.userId} has left`,
          messageType: "system",
          createdAt: data.timestamp,
        }]);
      }
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, [user, roomId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !ws || !user) return;

    ws.send(JSON.stringify({
      type: "chat_message",
      roomId,
      userId: user.id,
      content: message.trim(),
      messageType: "text",
    }));

    setMessage("");
  };

  const goBack = () => setLocation("/");

  if (isLoading) {
    return (
      <div className="min-h-screen miggi-gradient flex items-center justify-center">
        <div className="text-white text-center">
          <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen miggi-gradient flex items-center justify-center">
        <Card className="p-8 text-center">
          <i className="fas fa-exclamation-triangle text-4xl text-yellow-500 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Room Not Found</h3>
          <p className="text-gray-500 mb-4">The chat room you're looking for doesn't exist.</p>
          <Button onClick={goBack}>Go Back</Button>
        </Card>
      </div>
    );
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="min-h-screen miggi-gradient flex flex-col">
      {/* Header */}
      <div className="bg-blue-500 p-4 mobile-safe-area">
        <div className="flex items-center justify-between">
          <Button 
            onClick={goBack}
            variant="ghost" 
            size="sm"
            className="text-white p-2 hover:bg-white/20"
          >
            <i className="fas fa-arrow-left"></i>
          </Button>
          <div className="text-center">
            <h3 className="font-bold text-white">{room.name}</h3>
            <p className="text-xs text-white/75">Chatroom</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
              <i className="fas fa-list"></i>
            </Button>
            <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
              <i className="fas fa-ellipsis-v"></i>
            </Button>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
        <div className="space-y-3">
          {/* Welcome message */}
          <div className="text-center text-sm text-gray-500 mb-4">
            <p>Welcome to {room.name} chat room</p>
            <p>Currently {room.currentUsers || 0}/{room.maxUsers} users online</p>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className="text-sm">
              {msg.messageType === "system" ? (
                <p className="text-gray-500 text-center italic">{msg.content}</p>
              ) : (
                <div className="flex flex-wrap">
                  <span className="text-red-600 font-semibold mr-1">
                    {msg.userId || "User"}[{formatTime(msg.createdAt)}]:
                  </span>
                  <span className="text-gray-800 break-words">{msg.content}</span>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-white border-t p-4 mobile-safe-area">
        <form onSubmit={sendMessage} className="flex items-center space-x-2">
          <Button 
            type="button"
            variant="ghost" 
            size="sm"
            className="w-10 h-10 bg-gray-100 rounded-full p-0"
          >
            <i className="fas fa-smile text-cyan-500"></i>
          </Button>
          <Input
            type="text"
            placeholder="Type a message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 rounded-2xl border-gray-300"
          />
          <Button 
            type="submit"
            disabled={!message.trim()}
            className="w-10 h-10 bg-cyan-400 hover:bg-cyan-500 rounded-full p-0"
          >
            <i className="fas fa-paper-plane text-white"></i>
          </Button>
        </form>
      </div>
    </div>
  );
}
