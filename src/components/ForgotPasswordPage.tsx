import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ShieldCheck, Mail, ArrowLeft } from "lucide-react";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message);
        setStep(2);
      } else {
        toast.error(result.message || "Failed to send reset code.");
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message);
        navigate("/");
      } else {
        toast.error(result.message || "Failed to reset password.");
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
        
        {/* Left Panel */}
        <div className="relative hidden w-[45%] md:flex flex-col justify-center items-center p-12 overflow-hidden bg-slate-900 group">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-blue-600 blur-[100px] opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-600 blur-[120px] opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700 pointer-events-none" />
          
          <div className="relative z-10 w-full text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <span className="text-white text-sm font-semibold tracking-wide">Account Security</span>
            </div>
            
            <h2 className="text-white text-5xl font-extrabold leading-tight tracking-tight">
              Password
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 animate-pulse">
                 Recovery
              </span>
            </h2>
            
            <p className="text-slate-300 text-lg leading-relaxed font-medium pt-2 border-t border-white/10 mt-6 pt-6">
                Protecting your account is our top priority. Follow the steps carefully to regain access quickly and securely.
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex w-full flex-col justify-center px-8 py-10 md:w-[55%] md:px-12 bg-white">
          <Button variant="ghost" className="w-fit p-0 hover:bg-transparent -ml-2 mb-6 text-slate-500 hover:text-slate-800" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to login
          </Button>

          <h1 className="text-3xl font-extrabold text-slate-800">
             {step === 1 ? "Forgot Password?" : "Set New Password"}
          </h1>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            {step === 1 
              ? "No worries, we'll send you reset instructions. Please enter your email address below." 
              : `We sent a 6-digit recovery code to ${email}. Please enter it below to create your new password.`}
          </p>

          {step === 1 ? (
            <form className="mt-8 space-y-5" onSubmit={handleSendOtp}>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-bold text-slate-700">Account Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@university.edu" 
                    className="h-12 pl-10 bg-slate-50 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 transition-all font-medium" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <Button type="submit" className="h-12 w-full text-base font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30 hover:-translate-y-0.5 transition-all" disabled={isLoading}>
                {isLoading ? "Sending verification..." : "Send Reset Code"}
              </Button>
            </form>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={handleResetPassword}>
              <div className="space-y-1.5">
                <Label htmlFor="otp" className="text-sm font-bold text-slate-700">6-Digit Recovery Code</Label>
                <Input 
                  id="otp" 
                  type="text" 
                  placeholder="000000" 
                  maxLength={6}
                  className="h-12 bg-slate-50 border-slate-200 rounded-xl text-center text-xl tracking-widest font-black text-slate-800 focus:border-blue-500 transition-all" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // only accept digits
                  required 
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="newPassword" className="text-sm font-bold text-slate-700">New Password</Label>
                <Input 
                  id="newPassword" 
                  type="password" 
                  placeholder="Create a strong password..." 
                  className="h-12 bg-slate-50 border-slate-200 rounded-xl focus:border-blue-500 transition-all font-medium" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required 
                />
              </div>

              <Button type="submit" className="h-12 w-full text-base font-bold rounded-xl bg-slate-900 hover:bg-black text-white shadow-xl shadow-slate-900/20 hover:-translate-y-0.5 transition-all mt-6" disabled={isLoading}>
                {isLoading ? "Updating password..." : "Secure My Account"}
              </Button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
