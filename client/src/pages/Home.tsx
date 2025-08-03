import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import MobileHeader from "@/components/ui/mobile-header";
import NavigationTabs from "@/components/ui/navigation-tabs";

export default function Home() {
  const [activeTab, setActiveTab] = useState("home");
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: rooms = [] } = useQuery({
    queryKey: ["/api/rooms"],
  });

  const { data: feedPosts = [] } = useQuery({
    queryKey: ["/api/feed"],
  });

  const { data: storeItems = [] } = useQuery({
    queryKey: ["/api/store/items"],
  });

  const navigateToProfile = () => setLocation("/profile");
  const navigateToStore = () => setLocation("/store");
  const navigateToChat = (roomId: string) => setLocation(`/chat/${roomId}`);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const renderHomeTab = () => (
    <div className="p-6 space-y-6">
      {/* User Profile Card */}
      <Card className="bg-white p-6 shadow-lg">
        <div className="flex items-center mb-4">
          <Avatar className="w-16 h-16 mr-4">
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback className="bg-blue-500 text-white text-2xl font-bold">
              {user?.firstName?.[0] || user?.username?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800">
              {user?.username || "User"}
            </h3>
            <p className="text-gray-500">Ready to chat!</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm font-semibold">Online</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <i className="fas fa-star text-yellow-500 mr-1"></i>
              <span>{user?.level || 1}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <i className="fas fa-coins text-yellow-500 mr-1"></i>
              <span>{user?.credits || "0.00"} MCR</span>
            </div>
          </div>
          <Button 
            onClick={navigateToProfile}
            variant="ghost"
            className="text-cyan-500 text-sm font-semibold"
          >
            View Profile <i className="fas fa-arrow-right ml-1"></i>
          </Button>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-6 text-center cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setActiveTab("room")}>
          <div className="w-12 h-12 bg-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-users text-white text-xl"></i>
          </div>
          <h4 className="font-bold text-gray-800">Join Rooms</h4>
          <p className="text-sm text-gray-500">Discover amazing chat rooms</p>
        </Card>
        <Card className="p-6 text-center cursor-pointer hover:shadow-lg transition-shadow"
              onClick={navigateToStore}>
          <div className="w-12 h-12 bg-pink-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-shopping-cart text-white text-xl"></i>
          </div>
          <h4 className="font-bold text-gray-800">Store</h4>
          <p className="text-sm text-gray-500">Get gifts and emoticons</p>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h4 className="font-bold text-gray-800 mb-4">Recent Activity</h4>
        <div className="space-y-3">
          {rooms.slice(0, 3).map((room: any) => (
            <div key={room.id} className="flex items-center">
              <Avatar className="w-10 h-10 mr-3">
                <AvatarFallback className="bg-blue-500 text-white text-sm font-bold">
                  {room.name[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-semibold">Room: {room.name}</p>
                <p className="text-xs text-gray-500">
                  {room.currentUsers}/{room.maxUsers} users
                </p>
              </div>
            </div>
          ))}
          {rooms.length === 0 && (
            <p className="text-gray-500 text-center py-4">No recent activity</p>
          )}
        </div>
      </Card>
    </div>
  );

  const renderFeedTab = () => (
    <div className="p-6 space-y-6">
      {feedPosts.map((post: any) => (
        <Card key={post.id} className="overflow-hidden">
          <div className="p-4">
            <div className="flex items-center mb-3">
              <Avatar className="w-10 h-10 mr-3">
                <AvatarFallback className="bg-blue-500 text-white text-sm font-bold">
                  M
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="font-bold text-gray-800">User</h4>
                <p className="text-xs text-gray-500">
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="w-8 h-8 bg-cyan-400 rounded-lg flex items-center justify-center">
                <i className="fas fa-comment text-white text-sm"></i>
              </div>
            </div>
            
            <p className="text-gray-800 mb-3">{post.content}</p>
            
            {post.imageUrl && (
              <div className="relative mb-3 bg-gray-200 rounded-xl h-48 flex items-center justify-center">
                <img 
                  src={post.imageUrl} 
                  alt="Post content" 
                  className="max-w-full max-h-full object-cover rounded-xl"
                />
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" className="text-gray-600">
                  <i className="fas fa-thumbs-up mr-1"></i>
                  <span className="text-sm">{post.likes} likes</span>
                </Button>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <i className="fas fa-thumbs-up text-gray-600"></i>
                </Button>
                <Button variant="ghost" size="sm">
                  <i className="fas fa-comment text-gray-600"></i>
                </Button>
                <Button variant="ghost" size="sm">
                  <i className="fas fa-share text-gray-600"></i>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ))}
      {feedPosts.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No posts yet. Be the first to share something!</p>
        </Card>
      )}
    </div>
  );

  const renderRoomTab = () => (
    <div className="p-6 space-y-6">
      {/* Official Rooms */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-white flex items-center">
            <i className="fas fa-chevron-up mr-2"></i>OFFICIAL
          </h3>
        </div>
        <div className="space-y-2">
          {rooms
            .filter((room: any) => room.type === "official")
            .map((room: any) => (
              <Card 
                key={room.id}
                className="bg-white/10 backdrop-blur-sm border-white/20 p-4 cursor-pointer hover:bg-white/20 transition-colors"
                onClick={() => navigateToChat(room.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-cyan-400 rounded-lg flex items-center justify-center mr-3">
                      <i className="fas fa-users text-white"></i>
                    </div>
                    <span className="text-white font-semibold">{room.name}</span>
                  </div>
                  <span className="text-white/70 text-sm">
                    ({room.currentUsers}/{room.maxUsers})
                  </span>
                </div>
              </Card>
            ))}
        </div>
      </div>

      {/* Public Rooms */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-white flex items-center">
            <i className="fas fa-chevron-up mr-2"></i>PUBLIC ROOMS
          </h3>
        </div>
        <div className="space-y-2">
          {rooms
            .filter((room: any) => room.type === "public")
            .map((room: any) => (
              <Card 
                key={room.id}
                className="bg-white/10 backdrop-blur-sm border-white/20 p-4 cursor-pointer hover:bg-white/20 transition-colors"
                onClick={() => navigateToChat(room.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                      <i className="fas fa-globe text-white"></i>
                    </div>
                    <span className="text-white font-semibold">{room.name}</span>
                  </div>
                  <span className="text-white/70 text-sm">
                    ({room.currentUsers}/{room.maxUsers})
                  </span>
                </div>
              </Card>
            ))}
        </div>
      </div>

      {rooms.length === 0 && (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-8 text-center">
          <i className="fas fa-comments text-white/50 text-4xl mb-4"></i>
          <p className="text-white/70">No rooms available</p>
        </Card>
      )}
    </div>
  );

  const renderChatTab = () => (
    <div className="p-6">
      <Card className="p-8 text-center">
        <i className="fas fa-comment-dots text-4xl text-gray-400 mb-4"></i>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Join a Room to Start Chatting</h3>
        <p className="text-gray-500 mb-4">Select a room from the ROOM tab to start chatting with others.</p>
        <Button onClick={() => setActiveTab("room")} className="bg-cyan-400 hover:bg-cyan-500">
          Browse Rooms
        </Button>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen miggi-gradient flex flex-col">
      <MobileHeader 
        title="Miggi"
        onStoreClick={navigateToStore}
        onLogoutClick={handleLogout}
      />
      
      <NavigationTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabs={[
          { id: "home", label: "HOME" },
          { id: "feed", label: "FEED" },
          { id: "room", label: "ROOM" },
          { id: "chat", label: "CHAT" },
        ]}
      />

      <div className="flex-1 overflow-y-auto">
        {activeTab === "home" && renderHomeTab()}
        {activeTab === "feed" && renderFeedTab()}
        {activeTab === "room" && renderRoomTab()}
        {activeTab === "chat" && renderChatTab()}
      </div>
    </div>
  );
}
