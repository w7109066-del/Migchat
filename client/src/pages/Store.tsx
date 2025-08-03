import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Store() {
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

  const { data: virtualGifts = [] } = useQuery({
    queryKey: ["/api/store/items", { category: "virtual_gifts" }],
    queryFn: () => 
      fetch("/api/store/items?category=virtual_gifts")
        .then(res => res.json()),
  });

  const { data: emoticons = [] } = useQuery({
    queryKey: ["/api/store/items", { category: "emoticons" }],
    queryFn: () => 
      fetch("/api/store/items?category=emoticons")
        .then(res => res.json()),
  });

  const { data: addons = [] } = useQuery({
    queryKey: ["/api/store/items", { category: "addons" }],
    queryFn: () => 
      fetch("/api/store/items?category=addons")
        .then(res => res.json()),
  });

  const purchaseMutation = useMutation({
    mutationFn: async (itemId: string) => {
      await apiRequest("POST", "/api/store/purchase", { itemId });
    },
    onSuccess: () => {
      toast({
        title: "Purchase Successful",
        description: "Item has been added to your inventory!",
      });
      // Invalidate user data to refresh credits
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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
        title: "Purchase Failed",
        description: "Unable to purchase item. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen miggi-gradient flex items-center justify-center">
        <div className="text-white text-center">
          <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
          <p>Loading store...</p>
        </div>
      </div>
    );
  }

  const goBack = () => setLocation("/");

  const handlePurchase = (itemId: string) => {
    purchaseMutation.mutate(itemId);
  };

  const renderStoreItems = (items: any[], title: string, iconClass: string) => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <Button variant="ghost" className="text-cyan-400 font-semibold">
          MORE
        </Button>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        {items.slice(0, 6).map((item: any) => (
          <Card key={item.id} className="p-4 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-2xl mx-auto mb-2 flex items-center justify-center">
              <i className={`${iconClass} text-white text-2xl`}></i>
            </div>
            <h4 className="font-bold text-gray-800 text-sm mb-1">{item.name}</h4>
            <p className="text-pink-500 font-bold text-sm mb-2">MCR {item.price}</p>
            <Button 
              onClick={() => handlePurchase(item.id)}
              disabled={purchaseMutation.isPending}
              className="w-full bg-cyan-400 hover:bg-cyan-500 text-white text-xs py-1"
            >
              Buy
            </Button>
          </Card>
        ))}
        
        {items.length === 0 && (
          <div className="col-span-3 text-center py-8">
            <p className="text-white/70">No items available</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen miggi-gradient flex flex-col">
      {/* Header */}
      <div className="bg-blue-500 px-6 py-6 mobile-safe-area">
        <div className="flex items-center justify-between mb-4">
          <Button 
            onClick={goBack}
            variant="ghost" 
            size="sm"
            className="text-white p-2 hover:bg-white/20"
          >
            <i className="fas fa-arrow-left text-xl"></i>
          </Button>
          <h1 className="text-2xl font-bold text-white">STORE</h1>
          <div className="w-6"></div>
        </div>
        
        <div className="text-center">
          <div className="inline-flex items-center bg-white/10 rounded-full px-4 py-2">
            <i className="fas fa-coins text-yellow-400 mr-2"></i>
            <span className="text-white font-bold">
              {user?.credits || "0.00"} MCR
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {/* Virtual Gifts */}
        {renderStoreItems(virtualGifts, "Virtual Gifts", "fas fa-gift")}

        {/* Emoticons */}
        {renderStoreItems(emoticons, "Emoticons", "fas fa-smile")}

        {/* Add-ons */}
        {renderStoreItems(addons, "Add-ons", "fas fa-plus")}

        {/* Empty State */}
        {virtualGifts.length === 0 && emoticons.length === 0 && addons.length === 0 && (
          <Card className="p-8 text-center">
            <i className="fas fa-store text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Store Coming Soon</h3>
            <p className="text-gray-500">Check back later for amazing gifts and items!</p>
          </Card>
        )}
      </div>
    </div>
  );
}
