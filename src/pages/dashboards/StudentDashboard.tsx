import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GraduationCap, LogOut, BookOpen, Clock, Calendar, Users, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface Event {
  id: number;
  title: string;
  date: string;
  type: string;
}

interface Alumni {
  name: string;
  domain: string;
  currentPosition: string;
  email: string;
}

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [searchDomain, setSearchDomain] = useState("");
  const [userName, setUserName] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/");
  };

  useEffect(() => {
    // Fetch Events
    fetch("/api/events")
      .then(res => res.json())
      .then(data => setEvents(data));

    // Fetch All Alumni initially
    fetch("/api/alumni")
      .then(res => res.json())
      .then(data => setAlumni(data));

    // Get user from localStorage
    const userJson = localStorage.getItem("user");
    if (userJson) {
      const user = JSON.parse(userJson);
      setUserName(user.name);
    } else {
      toast.error("Please login to access the portal");
      navigate("/");
    }
  }, [navigate]);

  const handleSearch = () => {
    fetch(`/api/alumni?domain=${searchDomain}`)
      .then(res => res.json())
      .then(data => setAlumni(data));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <nav className="border-b bg-card px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight">Student Portal</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-bold text-foreground">{userName}</span>
            <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">Active Student</span>
          </div>
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 font-bold text-primary">
            {userName?.charAt(0)}
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-12">
        <header>
          <h1 className="text-4xl font-black text-foreground tracking-tight">Student Dashboard</h1>
          <p className="text-muted-foreground mt-2 text-lg">Manage your academic life and network with alumni.</p>
        </header>

        {/* Section: College Events */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Upcoming College Events</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="p-6 rounded-2xl bg-card border shadow-sm hover:shadow-md transition-all">
                <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/10 rounded-full">{event.type}</span>
                <h3 className="text-xl font-bold mt-3">{event.title}</h3>
                <div className="flex items-center gap-2 text-muted-foreground mt-4 text-sm font-medium">
                  <Calendar className="h-4 w-4" />
                  {event.date}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Alumni Directory */}
        <section>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold">Alumni Directory</h2>
            </div>
            <div className="flex gap-2 max-w-md w-full">
              <Input 
                placeholder="Search by domain (e.g. Data Science)" 
                value={searchDomain}
                onChange={(e) => setSearchDomain(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch} size="icon">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.length > 0 ? alumni.map((person, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Users className="h-12 w-12" />
                 </div>
                 <h3 className="text-lg font-bold">{person.name}</h3>
                 <p className="text-sm font-bold text-primary mt-1">{person.domain}</p>
                 <p className="text-sm text-muted-foreground mt-3 font-medium">{person.currentPosition}</p>
                 <Button variant="link" className="p-0 mt-4 text-primary font-bold h-auto">Contact via Email</Button>
              </div>
            )) : (
              <div className="col-span-full py-12 text-center border-2 border-dashed rounded-3xl text-muted-foreground font-medium">
                No alumni found in this domain. Try another search.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
