import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "./theme-provider";
import { motion } from "framer-motion";
import { MoonIcon, SunIcon, Search, BookOpen, Database, Home, Menu, X, LogIn, UserPlus } from "lucide-react";

interface UserData {
  username: string;
  email: string;
}

const Header: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    
    // 获取当前用户信息
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
    navigate("/");
  };

  return (
    <motion.header
      className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between p-4 lg:px-8" aria-label="Global">
        <div className="flex lg:flex-1">
          <Link to="/" className="-m-1.5 p-1.5 flex items-center">
            <span className="sr-only">MatSCI</span>
            <span className="text-2xl font-bold text-gradient">MatSCI</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden">
          <button
            type="button"
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-foreground"
            onClick={() => setMobileMenuOpen(true)}
          >
            <span className="sr-only">Open main menu</span>
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* Desktop navigation */}
        <div className="hidden lg:flex lg:gap-x-8">
          <Link
            to="/"
            className="text-sm font-semibold leading-6 text-foreground hover:text-primary transition-colors flex items-center"
          >
            <Home className="w-4 h-4 mr-1" />
            首页
          </Link>
          <Link
            to="/search"
            className="text-sm font-semibold leading-6 text-foreground hover:text-primary transition-colors flex items-center"
          >
            <Search className="w-4 h-4 mr-1" />
            搜索
          </Link>
          <Link
            to={user ? "/workspace" : "/auth"}
            className="text-sm font-semibold leading-6 text-foreground hover:text-primary transition-colors flex items-center"
          >
            <Database className="w-4 h-4 mr-1" />
            工作区
          </Link>
          <Link
            to="/about"
            className="text-sm font-semibold leading-6 text-foreground hover:text-primary transition-colors flex items-center"
          >
            <BookOpen className="w-4 h-4 mr-1" />
            关于
          </Link>
        </div>

        <div className="hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-4">
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
          )}
          
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{user.username}</span>
              <button 
                onClick={handleLogout}
                className="apple-button py-1.5 px-4"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link 
                to="/auth" 
                className="flex items-center gap-1 text-sm font-semibold text-foreground hover:text-primary transition-colors"
              >
                <LogIn className="h-4 w-4" />
                Login
              </Link>
              <Link 
                to="/auth" 
                className="apple-button py-1.5 px-4 flex items-center gap-1"
                onClick={() => {
                  localStorage.setItem("authMode", "register");
                }}
              >
                <UserPlus className="h-4 w-4" />
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 z-50" />
          <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-background px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="flex items-center justify-between">
              <Link to="/" className="-m-1.5 p-1.5">
                <span className="sr-only">MatSCI</span>
                <span className="text-2xl font-bold text-gradient">MatSCI</span>
              </Link>
              <button
                type="button"
                className="-m-2.5 rounded-md p-2.5 text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Close menu</span>
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-border">
                <div className="space-y-2 py-6">
                  <Link
                    to="/"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-foreground hover:bg-primary/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center">
                      <Home className="w-5 h-5 mr-2" />
                      首页
                    </div>
                  </Link>
                  <Link
                    to="/search"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-foreground hover:bg-primary/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center">
                      <Search className="w-5 h-5 mr-2" />
                      搜索
                    </div>
                  </Link>
                  <Link
                    to={user ? "/workspace" : "/auth"}
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-foreground hover:bg-primary/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center">
                      <Database className="w-5 h-5 mr-2" />
                      工作区
                    </div>
                  </Link>
                  <Link
                    to="/about"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-foreground hover:bg-primary/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      关于
                    </div>
                  </Link>
                </div>
                <div className="py-6">
                  {user ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">已登录为：{user.username}</p>
                      <button 
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full apple-button py-2"
                      >
                        Logout
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Link
                        to="/auth"
                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-foreground hover:bg-primary/10"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className="flex items-center">
                          <LogIn className="w-5 h-5 mr-2" />
                          Login
                        </div>
                      </Link>
                      <Link
                        to="/auth"
                        className="-mx-3 block rounded-lg px-3 py-2 bg-primary text-primary-foreground font-semibold leading-7"
                        onClick={() => {
                          localStorage.setItem("authMode", "register");
                          setMobileMenuOpen(false);
                        }}
                      >
                        <div className="flex items-center">
                          <UserPlus className="w-5 h-5 mr-2" />
                          Sign Up
                        </div>
                      </Link>
                    </div>
                  )}
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">切换主题</div>
                    {mounted && (
                      <button
                        onClick={() => {
                          setTheme(theme === "dark" ? "light" : "dark")
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.header>
  );
};

export default Header; 