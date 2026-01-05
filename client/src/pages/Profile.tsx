import { useState } from "react";
import { useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Settings, MapPin, Award, Heart, HelpCircle, LogOut, Globe, Bell } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { t, language, setLanguage } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: coupons } = trpc.coupons.list.useQuery(undefined, { enabled: isAuthenticated });

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex items-center justify-center">
        <Button onClick={() => (window.location.href = getLoginUrl())}>Login</Button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-br from-pink-400 to-pink-600 pt-12 pb-20 px-4 relative">
        <div className="absolute top-4 right-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-full bg-white/20 backdrop-blur-sm text-white">
                <Settings className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => {}}>
                <Globe className="w-4 h-4 mr-2" />
                {t("profile.language")} ({language.toUpperCase()})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {}}>
                <Bell className="w-4 h-4 mr-2" />
                {t("profile.notifications")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {}}>
                <Settings className="w-4 h-4 mr-2" />
                {t("profile.settings")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-col items-center text-white">
          <div className="w-20 h-20 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-2xl font-bold mb-3 relative">
            {user?.name?.charAt(0) || "U"}
            {/* Tier Badge */}
            <div className="absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-xs font-bold shadow-lg"
              style={{
                background: user?.tier === 'platinum' ? 'linear-gradient(135deg, #E5E4E2 0%, #BCC6CC 100%)' :
                           user?.tier === 'gold' ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' :
                           user?.tier === 'silver' ? 'linear-gradient(135deg, #C0C0C0 0%, #A8A8A8 100%)' :
                           'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)',
                color: user?.tier === 'platinum' || user?.tier === 'silver' ? '#333' : '#FFF'
              }}>
              {user?.tier?.toUpperCase() || 'BRONZE'}
            </div>
          </div>
          <h2 className="text-xl font-semibold">{user?.name || "User"}</h2>
          <p className="text-sm text-white/80">ID: {user?.id}</p>
          
          {/* Tier Progress Bar */}
          <div className="mt-4 w-full max-w-xs">
            <div className="flex justify-between text-xs text-white/90 mb-1">
              <span>
                {user?.tier === 'platinum' ? t("profile.platinumMember") :
                 user?.tier === 'gold' ? t("profile.goldMember") :
                 user?.tier === 'silver' ? t("profile.silverMember") :
                 t("profile.bronzeMember")}
              </span>
              <span>
                {user?.tier === 'platinum' ? t("profile.maxTier") : t("profile.nextTier")}
              </span>
            </div>
            
            {/* Progress Bar with Numeric Labels */}
            <div className="relative">
              <div className="flex justify-between text-xs text-white/80 mb-1">
                <span>₽0</span>
                <span>
                  ₽{user?.tier === 'gold' ? '20,000' : 
                     user?.tier === 'silver' ? '8,000' : 
                     user?.tier === 'bronze' ? '2,000' : '20,000+'}
                </span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500 relative"
                  style={{
                    width: user?.tier === 'platinum' ? '100%' : 
                      `${Math.min(100, ((parseFloat(user?.cumulativeSpent || '0') % 
                        (user?.tier === 'gold' ? 20000 : user?.tier === 'silver' ? 8000 : 2000)) / 
                        (user?.tier === 'gold' ? 20000 : user?.tier === 'silver' ? 8000 : 2000)) * 100)}%`,
                    background: 'linear-gradient(90deg, #FFF 0%, #FFD700 100%)'
                  }}
                >
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>
              </div>
            </div>
            
            {/* Cumulative Spending Display */}
            <p className="text-sm text-white/90 mt-2 text-center font-medium">
              {user?.tier === 'platinum' 
                ? `🎉 ${t("profile.maxTierReached")}: ₽${parseFloat(user?.cumulativeSpent || '0').toLocaleString()}`
                : `${t("profile.cumulativeSpending")}: ₽${parseFloat(user?.cumulativeSpent || '0').toLocaleString()} / ₽${
                    (user?.tier === 'gold' ? 20000 : 
                     user?.tier === 'silver' ? 8000 : 2000).toLocaleString()
                  }`
              }
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-4 -mt-12 mb-4">
        <Card className="p-4 shadow-lg">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600 mb-1">{t("profile.points")}</p>
              <p className="text-4xl font-bold text-pink-500">{user?.pointsBalance?.toLocaleString() || 0}</p>
              <p className="text-xs text-gray-500 mt-1">≈ ₽{user?.pointsBalance?.toLocaleString() || 0} RUB</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-pink-500">{coupons?.length || 0}</p>
              <p className="text-sm text-gray-600">{t("profile.coupons")}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-pink-500">¥0</p>
              <p className="text-sm text-gray-600">{t("profile.balance")}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Menu Items */}
      <div className="px-4 space-y-2">
        <MenuButton icon={MapPin} label={t("profile.myAddresses")} onClick={() => setLocation("/addresses")} />
        <MenuButton
          icon={Award}
          label={t("profile.kolCenter")}
          badge="NEW"
          onClick={() => {}}
        />
        <MenuButton icon={Heart} label={t("profile.favorites")} onClick={() => {}} />
        <MenuButton icon={HelpCircle} label={t("profile.helpSupport")} onClick={() => {}} />
      </div>

      {/* Logout Button */}
      <div className="px-4 mt-8">
        <Button
          variant="ghost"
          className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          {t("profile.logout")}
        </Button>
      </div>

      <BottomNav />
    </div>
  );
}

function MenuButton({
  icon: Icon,
  label,
  badge,
  onClick,
}: {
  icon: any;
  label: string;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-pink-500" />
        <span className="font-medium">{label}</span>
      </div>
      {badge && (
        <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">{badge}</span>
      )}
    </button>
  );
}
