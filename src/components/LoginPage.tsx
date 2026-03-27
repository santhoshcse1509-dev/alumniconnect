import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { GraduationCap, Users, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const userTypes = [
  { value: "student", label: "Student", icon: GraduationCap },
  { value: "alumni", label: "Alumni", icon: Users },
  { value: "admin", label: "Admin", icon: ShieldCheck },
] as const;

const LoginPage = () => {
  const [userType, setUserType] = useState<string>("student");
  const [remember, setRemember] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, userType }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message);
        // Store user info in localStorage for connecting LinkedIn later
        localStorage.setItem("user", JSON.stringify(result.user));
        // Navigate based on user type
        navigate(`/dashboard/${userType}`);
      } else {
        toast.error(result.message || "Login failed");
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-[900px] overflow-hidden rounded-2xl bg-card shadow-2xl shadow-primary/10">
        {/* Left Panel - Premium Animated Glassmorphism Aesthetic */}
        <div className="relative hidden w-[45%] overflow-hidden md:flex flex-col justify-center items-center p-12 relative overflow-hidden bg-slate-900 group">
          {/* Animated Background Gradients */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-blue-600 blur-[100px] opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-600 blur-[120px] opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700 pointer-events-none" />
          
          <div className="relative z-10 w-full text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <span className="text-white text-sm font-semibold tracking-wide">Secure Access</span>
            </div>
            
            <h2 className="text-white text-5xl font-extrabold leading-tight tracking-tight">
              Welcome
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 animate-pulse">
                 Back!
              </span>
            </h2>
            
            <p className="text-slate-300 text-lg leading-relaxed font-medium pt-2 border-t border-white/10 mt-6 pt-6">
                Connect seamlessly with your department network. Log into your university portal to continue.
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex w-full flex-col justify-center px-8 py-10 md:w-[55%] md:px-12">
          <h1 className="text-2xl font-bold text-foreground">Login</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back! Please login to your account.
          </p>

          {/* User Type Selector */}
          <div className="mt-6">
            <Label className="text-xs font-medium text-muted-foreground">Login As</Label>
            <div className="mt-2 flex gap-2">
              {userTypes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setUserType(value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    userType === value
                      ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                      : "border-slate-200 bg-white text-slate-500 hover:border-blue-400 hover:text-blue-600"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-sm text-foreground">User Name</Label>
              <Input id="username" name="username" placeholder="username@gmail.com" className="h-11" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm text-foreground">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" className="h-11" required />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(!!v)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  Remember Me
                </Label>
              </div>
              <Link to="/forgot-password" className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors">
                Forget Password?
              </Link>
            </div>

            <Button type="submit" className="h-12 w-full text-base font-bold rounded-xl bg-slate-900 hover:bg-black text-white hover:-translate-y-0.5 transition-all shadow-xl shadow-slate-900/20 active:translate-y-0" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New User?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              Signup
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
