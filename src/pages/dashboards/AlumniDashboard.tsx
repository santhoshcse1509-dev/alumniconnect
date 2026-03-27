import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Users, LogOut, Briefcase, Share2, MessageSquare, Linkedin, ExternalLink, ShieldCheck, CalendarDays, Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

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
  department?: string;
  profileImage?: string;
}

const AlumniDashboard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLinked, setIsLinked] = useState(false);
  const [alumniName, setAlumniName] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [alumniList, setAlumniList] = useState<Alumni[]>([]);
  const [searchDomain, setSearchDomain] = useState("");

  useEffect(() => {
    // Check for LinkedIn callback parameters
    if (searchParams.get("linked") === "true") {
      setIsLinked(true);
      const name = searchParams.get("name");
      const pic = searchParams.get("picture");
      if (name) setAlumniName(name);
      if (pic) setProfilePic(pic);
      
      // Update localStorage with the new profile info
      const userJson = localStorage.getItem("user");
      if (userJson) {
        const user = JSON.parse(userJson);
        user.name = name || user.name;
        user.profileImage = pic || user.profileImage;
        localStorage.setItem("user", JSON.stringify(user));
      }
      
      toast.success("Successfully connected with LinkedIn!");
    } else {
      // Get from localStorage if already logged in
      const userJson = localStorage.getItem("user");
      if (userJson) {
        const user = JSON.parse(userJson);
        setAlumniName(user.name);
        if (user.profileImage) {
          setProfilePic(user.profileImage);
          setIsLinked(true);
        }
      } else {
        // No user in session, redirect to login
        toast.error("Please login to access the dashboard");
        navigate("/");
      }
    }

    // Fetch Events
    fetch("/api/events")
      .then(res => res.json())
      .then(data => setEvents(data));

    // Fetch All Alumni initially
    fetch("/api/alumni")
      .then(res => res.json())
      .then(data => setAlumniList(data));
  }, [searchParams, navigate]);

  const handleSearch = () => {
    fetch(`/api/alumni?domain=${searchDomain}`)
      .then(res => res.json())
      .then(data => setAlumniList(data));
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleLinkProfile = () => {
    // Get user info from localStorage
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      toast.error("Please login again to link your profile");
      navigate("/");
      return;
    }
    
    const user = JSON.parse(userJson);
    const email = user?.email || "";
    
    if (!email) {
      toast.error("User email not found in session");
      return;
    }
    
    // Redirect to the identity verification page to prevent mismatching users
    navigate(`/verify-linkedin?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <nav className="border-b bg-white dark:bg-slate-900 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Users className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Alumni Connect</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-800 dark:text-white">{alumniName}</span>
            <span className="text-[10px] font-black uppercase tracking-tighter text-slate-400">Alumni Member</span>
          </div>
          {profilePic ? (
            <img src={profilePic} alt="Profile" className="h-10 w-10 rounded-full border-2 border-blue-600 object-cover shadow-md" />
          ) : (
            <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 font-bold text-blue-600">
              {alumniName?.charAt(0)}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-200 dark:border-slate-800">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Welcome back, <span className="text-blue-600">{alumniName || 'Alumnus'}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg font-medium">Manage your professional identity and network contributions.</p>
          </div>
          
          {/* Professional Connection Status */}
          <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all duration-500 ${isLinked ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className={`p-2 rounded-lg ${isLinked ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
               <Linkedin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Professional Identity</p>
              <p className="text-sm font-bold text-slate-800">{isLinked ? (alumniName || 'Profile Connected') : 'Identity Not Linked'}</p>
            </div>
            {!isLinked && (
              <Button size="sm" onClick={handleLinkProfile} className="bg-blue-600 hover:bg-blue-700 ml-2">Connect Profile</Button>
            )}
            {isLinked && (
               <ShieldCheck className="h-5 w-5 text-green-500 animate-in zoom-in" />
            )}
          </div>
        </header>

        {/* Professional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: "Network Reach", value: "240+", icon: Share2, color: "text-blue-600" },
              { label: "Mentorship Sessions", value: "12", icon: MessageSquare, color: "text-green-600" },
              { label: "Referral Bonus", value: "$400", icon: Briefcase, color: "text-purple-600" },
            ].map((stat, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm flex items-center justify-between">
                <div>
                   <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                   <p className="text-3xl font-black text-slate-800 dark:text-white">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color} opacity-40`} />
              </div>
            ))}
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl group hover:-translate-y-1 transition-all">
               <div className="bg-blue-100 p-4 rounded-2xl inline-block mb-8">
                  <Briefcase className="h-8 w-8 text-blue-600" />
               </div>
               <h3 className="text-2xl font-bold mb-4">Post Talent Opportunities</h3>
               <p className="text-slate-500 mb-8 leading-relaxed">
                  Refer students from your department for open positions at your current company. Help build the next generation of professionals.
               </p>
               <Button className="w-full h-14 bg-slate-900 hover:bg-black rounded-2xl font-bold text-lg">Create Referral Post</Button>
            </div>

            <div className="p-10 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-2xl group hover:-translate-y-1 transition-all">
               <div className="bg-white/20 p-4 rounded-2xl inline-block mb-8">
                  <Share2 className="h-8 w-8 text-white" />
               </div>
               <h3 className="text-2xl font-bold mb-4">Network Activity Feed</h3>
               <p className="text-white/80 mb-8 leading-relaxed">
                  See how other alumni are contributing and stay updated with your department's latest achievements and news.
               </p>
                <Button 
                  onClick={() => {
                    document.getElementById('directory-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  variant="secondary" 
                  className="w-full h-14 bg-white text-blue-800 hover:bg-slate-100 rounded-2xl font-bold text-lg flex items-center justify-center gap-2"
                >
                  Explore Network <ExternalLink className="h-5 w-5" />
                </Button>
            </div>
        </div>

        {/* Section: College Events */}
        <section className="mt-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-600/10 p-2 rounded-xl">
              <CalendarDays className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white uppercase tracking-tight">College Events</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group">
                <span className="text-xs font-black uppercase tracking-widest text-blue-600 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full">{event.type}</span>
                <h3 className="text-xl font-bold mt-4 text-slate-800 dark:text-white group-hover:text-blue-600 transition-colors uppercase">{event.title}</h3>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mt-6 text-sm font-bold">
                  <CalendarDays className="h-4 w-4" />
                  {event.date}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Alumni Directory */}
        <section id="directory-section" className="mt-16 pt-8 pb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600/10 p-2 rounded-xl">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white uppercase tracking-tight">Professional Network</h2>
            </div>
            <div className="flex gap-2 max-w-md w-full">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Filter by domain..." 
                  value={searchDomain}
                  onChange={(e) => setSearchDomain(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 h-12 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl"
                />
              </div>
              <Button onClick={handleSearch} className="h-12 w-12 rounded-xl bg-blue-600 hover:bg-blue-700">
                <Search className="h-5 w-5 text-white" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {alumniList.length > 0 ? alumniList.map((person, i) => (
              <div key={i} className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Linkedin className="h-16 w-16" />
                 </div>
                  <div className="flex items-center gap-4 mb-6">
                    {person.profileImage ? (
                      <img src={person.profileImage} alt={person.name} className="h-12 w-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm" />
                    ) : (
                      <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-blue-600 text-xl border border-slate-200 dark:border-slate-700">
                        {person.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white group-hover:text-blue-600 transition-colors uppercase">{person.name}</h3>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{person.currentPosition || 'Alumnus'}</p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <span className="inline-block px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-xs font-bold border border-blue-100 dark:border-blue-900/30">
                        {person.domain || 'Networking'}
                    </span>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium line-clamp-2">
                      Graduated from {person.department || 'the University'}. Currently active in the professional network.
                    </p>
                    <Button variant="outline" className="w-full mt-4 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl h-12">
                      View Profile
                    </Button>
                 </div>
              </div>
            )) : (
              <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 font-bold">
                 No profiles found. Try broadening your search.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AlumniDashboard;
