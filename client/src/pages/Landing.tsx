import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen miggi-gradient flex flex-col relative overflow-hidden">
      {/* Floating Background Decorations */}
      <div className="floating-shapes">
        <div className="shape w-20 h-20 bg-white rounded-full top-10 left-10"></div>
        <div className="shape w-16 h-16 bg-cyan-400 rounded-lg top-32 right-16 rotate-45"></div>
        <div className="shape w-12 h-12 bg-pink-400 rounded-full bottom-40 left-20"></div>
        <div className="shape w-24 h-8 bg-orange-400 rounded-full top-1/2 right-8"></div>
        
        <div className="emoji-decoration top-16 right-20">😊</div>
        <div className="emoji-decoration top-1/3 left-8">🎮</div>
        <div className="emoji-decoration bottom-1/3 right-12">💬</div>
        <div className="emoji-decoration bottom-20 left-16">🎉</div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 relative z-10">
        <div className="text-center mb-12 max-w-md w-full">
          {/* Logo */}
          <div className="mb-8">
            <h1 className="text-6xl font-bold text-white mb-4">Miggi</h1>
            <div className="w-16 h-1 bg-cyan-400 mx-auto rounded-full"></div>
          </div>
          
          {/* Welcome Card */}
          <Card className="bg-white/10 backdrop-blur-sm border border-white/20 p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">ENJOY YOUR CHAT</h2>
            <p className="text-white/80 text-lg leading-relaxed">
              Connect with friends, join amazing rooms, and discover a vibrant community of people from around the world.
            </p>
          </Card>
          
          {/* Action Buttons */}
          <div className="space-y-4">
            <Button 
              onClick={handleLogin}
              className="w-full bg-cyan-400 hover:bg-cyan-500 text-white font-bold py-4 px-8 rounded-2xl text-lg transition duration-300 shadow-lg h-auto"
            >
              <i className="fas fa-user-plus mr-2"></i>
              Get Started
            </Button>
            <Button 
              onClick={handleLogin}
              variant="outline"
              className="w-full bg-white/20 hover:bg-white/30 text-white font-semibold py-4 px-8 rounded-2xl text-lg transition duration-300 border border-white/30 h-auto"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Sign In
            </Button>
          </div>
        </div>
        
        {/* Page Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="flex space-x-2">
            <div className="w-2 h-2 bg-white rounded-full opacity-50"></div>
            <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
            <div className="w-2 h-2 bg-white rounded-full opacity-50"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
