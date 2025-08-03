import { useEffect } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen miggi-gradient flex items-center justify-center">
        <div className="text-white text-center">
          <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const goBack = () => setLocation("/");

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString();
  };

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    return user.username?.[0]?.toUpperCase() || "U";
  };

  return (
    <div className="min-h-screen miggi-gradient flex flex-col">
      {/* Header */}
      <div className="bg-blue-500 px-6 py-4 mobile-safe-area">
        <div className="flex items-center justify-between">
          <Button 
            onClick={goBack}
            variant="ghost" 
            size="sm"
            className="text-white p-2 hover:bg-white/20"
          >
            <i className="fas fa-arrow-left text-xl"></i>
          </Button>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-2">
              <i className="fas fa-circle text-white text-xs"></i>
            </div>
            <span className="text-white font-bold">{user.username}</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-white p-2 hover:bg-white/20"
          >
            <i className="fas fa-edit text-xl"></i>
          </Button>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Profile Stats */}
        <Card className="p-6">
          <div className="grid grid-cols-4 gap-4 text-center mb-6">
            <div>
              <h4 className="font-bold text-blue-500 text-lg">0</h4>
              <p className="text-xs text-gray-500">Posts</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-500 text-lg">0</h4>
              <p className="text-xs text-gray-500">Followers</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-500 text-lg">0</h4>
              <p className="text-xs text-gray-500">Following</p>
            </div>
            <div>
              <h4 className="font-bold text-blue-500 text-lg">0</h4>
              <p className="text-xs text-gray-500">Rooms</p>
            </div>
          </div>
          
          <div className="text-center pt-4 border-t border-gray-200">
            <Avatar className="w-20 h-20 mx-auto mb-4">
              <AvatarImage src={user.profileImageUrl} />
              <AvatarFallback className="bg-blue-500 text-white text-2xl font-bold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <h3 className="font-bold text-gray-800 text-xl mb-2">
              {user.firstName && user.lastName 
                ? `${user.firstName} ${user.lastName}` 
                : user.username}
            </h3>
            <p className="text-gray-500 text-sm mb-1">
              Level {user.level || 1} • {user.gender || "Not specified"}
            </p>
            <p className="text-gray-500 text-sm">
              Member since {formatDate(user.createdAt)}
            </p>
            {user.email && (
              <p className="text-gray-500 text-sm mt-1">{user.email}</p>
            )}
          </div>
        </Card>

        {/* Profile Actions Grid */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-star text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Level</h4>
            <p className="text-blue-500 font-bold">{user.level || 1}</p>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-user-friends text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Friends</h4>
            <p className="text-blue-500 font-bold">0</p>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-heart text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Likes</h4>
            <p className="text-blue-500 font-bold">0</p>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-gift text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Gifts rec...</h4>
            <p className="text-blue-500 font-bold">0</p>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-gift text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Gifts sent</h4>
            <p className="text-blue-500 font-bold">0</p>
          </Card>
          
          <Card className="p-4 text-center">
            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <i className="fas fa-images text-white"></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm">Gallery</h4>
            <p className="text-blue-500 font-bold">0</p>
          </Card>
        </div>

        {/* Account Actions */}
        <Card className="p-4">
          <h4 className="font-bold text-gray-800 mb-4">Account</h4>
          <div className="space-y-2">
            <Button variant="ghost" className="w-full justify-start text-left">
              <i className="fas fa-cog mr-3"></i>
              Settings
            </Button>
            <Button variant="ghost" className="w-full justify-start text-left">
              <i className="fas fa-shield-alt mr-3"></i>
              Privacy
            </Button>
            <Button variant="ghost" className="w-full justify-start text-left">
              <i className="fas fa-question-circle mr-3"></i>
              Help & Support
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-left text-red-500 hover:text-red-600"
              onClick={() => window.location.href = "/api/logout"}
            >
              <i className="fas fa-sign-out-alt mr-3"></i>
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
