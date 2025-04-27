import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Lock, Mail, ArrowRight, UserPlus, MoonIcon, SunIcon, Home } from "lucide-react";
import { useTheme } from "../components/theme-provider";

// 模拟用户数据存储
interface UserData {
  email: string;
  username: string;
  password: string;
}

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  
  const [users, setUsers] = useState<UserData[]>(() => {
    const savedUsers = localStorage.getItem("users");
    return savedUsers ? JSON.parse(savedUsers) : [];
  });

  // 从localStorage中读取authMode
  useEffect(() => {
    setMounted(true);
    const authMode = localStorage.getItem("authMode");
    if (authMode === "register") {
      setIsLogin(false);
      localStorage.removeItem("authMode");
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      // 登录逻辑
      const user = users.find(u => 
        (u.username === formData.username || u.email === formData.username) && 
        u.password === formData.password
      );
      
      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        navigate("/workspace");
      } else {
        setError("用户名或密码错误");
      }
    } else {
      // 注册逻辑
      if (!formData.email || !formData.username || !formData.password) {
        setError("所有字段都必须填写");
        return;
      }
      
      if (formData.password.length < 6) {
        setError("密码必须至少6个字符");
        return;
      }
      
      if (users.some(u => u.email === formData.email)) {
        setError("该邮箱已被注册");
        return;
      }
      
      if (users.some(u => u.username === formData.username)) {
        setError("该用户名已被注册");
        return;
      }
      
      const newUser = {
        email: formData.email,
        username: formData.username,
        password: formData.password
      };
      
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      localStorage.setItem("users", JSON.stringify(updatedUsers));
      localStorage.setItem("currentUser", JSON.stringify(newUser));
      
      navigate("/workspace");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/20">
      {/* 顶部导航栏 */}
      <div className="w-full flex items-center justify-between p-4 absolute top-0 left-0 z-50">
        {/* <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
          <Home className="h-5 w-5" />
          <span className="font-medium">返回首页</span>
        </Link> */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>
        )}
      </div>
      
      {/* 主要内容 */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="bg-card shadow-2xl rounded-2xl overflow-hidden border border-border/50">
            <div className="p-8">
              <h1 className="text-3xl font-bold text-center mb-2 text-gradient">
                MatSCI
              </h1>
              <p className="text-muted-foreground text-center mb-6">
                {isLogin ? "登录您的账户以继续使用" : "注册新账户以开始使用"}
              </p>
              
              <div className="mb-8">
                <div className="flex rounded-lg bg-secondary p-1">
                  <button
                    onClick={() => setIsLogin(true)}
                    className={`flex-1 py-2 rounded-md transition-all font-medium text-sm ${
                      isLogin 
                        ? "bg-primary text-primary-foreground shadow-sm" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setIsLogin(false)}
                    className={`flex-1 py-2 rounded-md transition-all font-medium text-sm ${
                      !isLogin 
                        ? "bg-primary text-primary-foreground shadow-sm" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      type="text"
                      name="username"
                      placeholder={isLogin ? "用户名或邮箱" : "用户名"}
                      value={formData.username}
                      onChange={handleChange}
                      className="pl-10 w-full rounded-lg border border-input bg-background py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                      required
                    />
                  </div>
                  <label className="block text-xs text-muted-foreground mt-1.5 ml-1">
                    {isLogin ? "输入您的用户名或邮箱" : "请设置您的用户名"}
                  </label>
                </div>
                
                {!isLogin && (
                  <div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
                        <Mail className="h-5 w-5" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        placeholder="电子邮箱"
                        value={formData.email}
                        onChange={handleChange}
                        className="pl-10 w-full rounded-lg border border-input bg-background py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                      />
                    </div>
                    <label className="block text-xs text-muted-foreground mt-1.5 ml-1">
                      请提供有效的电子邮箱
                    </label>
                  </div>
                )}
                
                <div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      placeholder="密码"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-10 w-full rounded-lg border border-input bg-background py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                      required
                    />
                  </div>
                  <label className="block text-xs text-muted-foreground mt-1.5 ml-1">
                    {isLogin ? "输入您的密码" : "请设置强密码（至少6位）"}
                  </label>
                </div>
                
                {error && (
                  <div className="py-2 px-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                    {error}
                  </div>
                )}
                
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {isLogin ? (
                    <>
                      Login <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Sign Up <UserPlus className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
              
              {isLogin && (
                <div className="mt-4 text-center">
                  <button 
                    onClick={() => navigate("/")}
                    className="text-sm text-primary hover:underline"
                  >
                    继续以访客身份浏览
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            通过登录，即表示您同意我们的 <Link to="/terms" className="text-primary hover:underline">服务条款</Link> 和 <Link to="/privacy" className="text-primary hover:underline">隐私政策</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage; 