import { Button } from "@/components/ui/button";

interface MobileHeaderProps {
  title: string;
  onStoreClick?: () => void;
  onLogoutClick?: () => void;
}

export default function MobileHeader({ title, onStoreClick, onLogoutClick }: MobileHeaderProps) {
  return (
    <div className="bg-blue-500 px-6 py-4 shadow-lg mobile-safe-area">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <div className="flex space-x-4 text-white text-xl">
          <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
            <i className="fas fa-user-friends"></i>
          </Button>
          <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
            <i className="fas fa-bell"></i>
          </Button>
          <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
            <i className="fas fa-envelope"></i>
          </Button>
          <Button variant="ghost" size="sm" className="text-white p-2 hover:bg-white/20">
            <i className="fas fa-globe"></i>
          </Button>
          {onStoreClick && (
            <Button 
              onClick={onStoreClick}
              variant="ghost" 
              size="sm" 
              className="text-white p-2 hover:bg-white/20"
            >
              <i className="fas fa-shopping-cart"></i>
            </Button>
          )}
          {onLogoutClick && (
            <Button 
              onClick={onLogoutClick}
              variant="ghost" 
              size="sm" 
              className="text-white p-2 hover:bg-white/20"
            >
              <i className="fas fa-sign-out-alt"></i>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
