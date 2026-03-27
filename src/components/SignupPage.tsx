import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GraduationCap, Users, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { toast } from "sonner";

const userTypes = [
  { value: "student", label: "Student", icon: GraduationCap },
  { value: "alumni", label: "Alumni", icon: Users },
  { value: "admin", label: "Admin", icon: ShieldCheck },
] as const;

type UserType = "student" | "alumni" | "admin";

const fieldsByType: Record<UserType, { id: string; label: string; placeholder: string; type?: string }[]> = {
  // ... (keeping existing fields)
  student: [
    { id: "name", label: "Name", placeholder: "Enter your full name" },
    { id: "department", label: "Department & Year", placeholder: "e.g. CSE - 3rd Year" },
    { id: "email", label: "Email ID", placeholder: "username@gmail.com", type: "email" },
    { id: "mobile", label: "Mobile No", placeholder: "Enter mobile number", type: "tel" },
    { id: "registerNumber", label: "Register Number", placeholder: "Enter register number" },
  ],
  alumni: [
    { id: "name", label: "Name", placeholder: "Enter your full name" },
    { id: "email", label: "Email ID", placeholder: "username@gmail.com", type: "email" },
    { id: "mobile", label: "Mobile No", placeholder: "Enter mobile number", type: "tel" },
    { id: "passedOutYear", label: "Passed Out Year", placeholder: "e.g. 2020" },
    { id: "department", label: "Department", placeholder: "e.g. CSE" },
    { id: "currentPosition", label: "Current Working Position", placeholder: "e.g. Software Engineer" },
    { id: "domain", label: "Domain", placeholder: "e.g. Web Development" },
  ],
  admin: [
    { id: "name", label: "Name", placeholder: "Enter your full name" },
    { id: "email", label: "Email ID", placeholder: "username@gmail.com", type: "email" },
    { id: "idNumber", label: "ID Number", placeholder: "Enter your ID number" },
    { id: "mobile", label: "Mobile No", placeholder: "Enter mobile number", type: "tel" },
    { id: "department", label: "Department", placeholder: "e.g. Administration" },
  ],
};

const SignupPage = () => {
  const [userType, setUserType] = useState<UserType>("student");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const fields = fieldsByType[userType];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, userType }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message);
        // Store user info in localStorage for connecting LinkedIn later
        localStorage.setItem("user", JSON.stringify(result.user));
        navigate(`/dashboard/${userType}`);
      } else {
        toast.error(result.message || "Signup failed");
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-[950px] overflow-hidden rounded-2xl bg-card shadow-2xl shadow-primary/10">
        {/* Left Panel */}
        <div className="relative hidden w-[40%] overflow-hidden md:block">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-[hsl(280,60%,65%)] to-accent" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 700" fill="none">
            <ellipse cx="200" cy="400" rx="260" ry="200" fill="hsl(262 68% 56% / 0.4)" />
            <ellipse cx="100" cy="250" rx="180" ry="180" fill="hsl(30 80% 70% / 0.35)" />
            <ellipse cx="320" cy="150" rx="150" ry="150" fill="hsl(280 60% 65% / 0.3)" />
          </svg>
          <div className="relative z-10 flex h-full flex-col justify-between p-8">
            <div className="text-2xl font-bold tracking-tight text-primary-foreground">◭</div>
            <h2 className="text-4xl font-extrabold leading-tight text-primary-foreground lg:text-5xl">
              Create
              <br />
              Account
            </h2>
            <div />
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex w-full flex-col justify-center px-8 py-8 md:w-[60%] md:px-10">
          <h1 className="text-2xl font-bold text-foreground">Sign Up</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your account to get started.
          </p>

          {/* User Type Selector */}
          <div className="mt-5">
            <Label className="text-xs font-medium text-muted-foreground">Register As</Label>
            <div className="mt-2 flex gap-2">
              {userTypes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setUserType(value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                    userType === value
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
            {fields.map((field) => (
              <div key={field.id} className="space-y-1">
                <Label htmlFor={field.id} className="text-sm text-foreground">
                  {field.label}
                </Label>
                <Input
                  id={field.id}
                  name={field.id}
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  className="h-10"
                  required
                />
              </div>
            ))}

            <div className="space-y-1">
              <Label htmlFor="password" className="text-sm text-foreground">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" className="h-10" required />
            </div>

            <Button type="submit" className="!mt-5 h-11 w-full text-base font-semibold" disabled={isLoading}>
              {isLoading ? "Signing up..." : "Sign Up"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/" className="font-semibold text-primary hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
