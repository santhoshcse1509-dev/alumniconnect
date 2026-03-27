import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ShieldCheck, ArrowLeft } from "lucide-react";

const VerifyLinkedIn = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alreadyLinked, setAlreadyLinked] = useState(false);
  const [userName, setUserName] = useState("");
  
  const email = searchParams.get("email");

  useEffect(() => {
    // Check if the user is already linked by checking local storage
    const userJson = localStorage.getItem("user");
    if (userJson) {
      const user = JSON.parse(userJson);
      setUserName(user.name || "");
      if (user.linkedinId || user.profileImage) {
         setAlreadyLinked(true);
      }
    }
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error("Please enter your password");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      
      if (data.success) {
        toast.success("Identity verified! Redirecting to LinkedIn...");
        // Redirect to real LinkedIn OAuth after successful password verification
        window.location.href = `/auth/linkedin?email=${encodeURIComponent(email || "")}`;
      } else {
        toast.error(data.message || "Incorrect password");
      }
    } catch (err) {
      toast.error("An error occurred during verification");
    } finally {
      setLoading(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Invalid Request</h2>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-xl border border-slate-100">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
           {alreadyLinked ? "Reconnect Your Identity" : "Verify Your Identity"}
        </h1>
        <p className="text-center text-slate-500 mb-8">
          {alreadyLinked ? 
            `Hi ${userName}, you have securely linked your details before. Enter your app password to confirm your identity and reconnect your LinkedIn account.` : 
            `Welcome new user! Please enter your app password to confirm your identity before connecting your LinkedIn account for the first time.`
          }
        </p>

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Account Email</label>
            <Input type="email" value={email} disabled className="bg-slate-50" />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Password</label>
            <Input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="flex gap-4">
            <Button 
              type="button" 
              variant="outline" 
              className="w-full"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify & Connect"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyLinkedIn;
