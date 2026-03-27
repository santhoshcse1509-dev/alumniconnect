import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, LogOut, PieChart, Users, Settings, Activity, GraduationCap, CalendarDays, Trash2, Edit, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface User {
  _id: string;
  name: string;
  email: string;
  userType: string;
  department?: string;
  domain?: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
  type: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [adminName, setAdminName] = useState("");
  const [activeTab, setActiveTab] = useState("Dashboard");

  // Event Form State
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({ title: "", date: "", type: "Technical" });

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const fetchUsers = () => {
    fetch("/api/users")
      .then(res => res.json())
      .then(data => setUsers(data));
  };

  const fetchEvents = () => {
    fetch("/api/events")
      .then(res => res.json())
      .then(data => setEvents(data));
  };

  useEffect(() => {
    fetchUsers();
    fetchEvents();

    const userJson = localStorage.getItem("user");
    if (userJson) {
      const user = JSON.parse(userJson);
      setAdminName(user.name);
    } else {
      toast.error("Access denied. Please login first.");
      navigate("/");
    }
  }, [navigate]);

  const handleDeleteUser = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the user ${name}?`)) return;
    try {
        const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
        if (res.ok) {
            toast.success("User deleted successfully!");
            fetchUsers();
        } else {
            toast.error("Failed to delete user.");
        }
    } catch (err) {
        toast.error("Error deleting user.");
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title || !eventForm.date || !eventForm.type) {
        toast.error("Please fill in all event fields");
        return;
    }

    try {
        const method = editingEventId ? 'PUT' : 'POST';
        const url = editingEventId ? `/api/events/${editingEventId}` : '/api/events';
        
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventForm)
        });

        if (res.ok) {
            toast.success(`Event ${editingEventId ? 'updated' : 'created'} successfully!`);
            setShowEventForm(false);
            setEditingEventId(null);
            setEventForm({ title: "", date: "", type: "Technical" });
            fetchEvents();
        } else {
            toast.error("Failed to save event.");
        }
    } catch (err) {
        toast.error("Error saving event.");
    }
  };

  const handleEditEvent = (event: Event) => {
      setEditingEventId(event.id);
      setEventForm({ title: event.title, date: event.date, type: event.type });
      setShowEventForm(true);
  };

  const handleDeleteEvent = async (id: string, title: string) => {
      if (!window.confirm(`Are you sure you want to delete the event "${title}"?`)) return;
      try {
          const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
          if (res.ok) {
              toast.success("Event deleted successfully!");
              fetchEvents();
          } else {
              toast.error("Failed to delete event.");
          }
      } catch (err) {
          toast.error("Error deleting event.");
      }
  };


  const studentCount = users.filter(u => u.userType === "student").length;
  const alumniCount = users.filter(u => u.userType === "alumni").length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-950 p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-10 pb-4 border-b border-slate-800">
            <div className="bg-rose-600 p-2 rounded-xl">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white leading-tight">Admin Hub</span>
              <span className="text-[10px] uppercase font-black tracking-widest text-rose-500">{adminName || 'Root Admin'}</span>
            </div>
          </div>

          <nav className="space-y-4">
            {[
              { label: "Dashboard", icon: PieChart },
              { label: "User Management", icon: Users },
              { label: "Event Management", icon: CalendarDays },
              { label: "Settings", icon: Settings },
            ].map((item, i) => {
              const isActive = activeTab === item.label;
              return (
                <div
                    key={i}
                    onClick={() => setActiveTab(item.label)}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                    isActive ? "bg-slate-800 text-white shadow-lg shadow-black/20" : "text-slate-400 hover:bg-slate-900 group"
                    }`}
                >
                    <item.icon className={`h-5 w-5 ${isActive ? "text-rose-500" : "group-hover:text-rose-400"}`} />
                    <span className="font-semibold text-sm">{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>

        <Button
          variant="ghost"
          onClick={handleLogout}
          className="text-slate-400 hover:text-white hover:bg-slate-900 bg-transparent flex items-center gap-2 justify-start px-3 py-6 rounded-2xl border border-slate-800"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-bold">Logout</span>
        </Button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10 bg-[radial-gradient(circle_at_top_right,_#1e293b,_#020617)]">
        
        {activeTab === "Dashboard" && (
            <>
                <header className="mb-12">
                <h1 className="text-4xl font-extrabold tracking-tight text-white">System Overview</h1>
                <p className="text-slate-400 mt-2 text-lg">Central control and analytics panel for the portal.</p>
                </header>

                {/* Info Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                <div className="p-8 rounded-3xl bg-slate-900/50 backdrop-blur-md border border-slate-800 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity">
                    <Activity className="h-24 w-24 text-rose-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-6">User Statistics</h3>
                    <div className="flex gap-12 text-center">
                    <div>
                        <p className="text-4xl font-black text-rose-500">{studentCount}</p>
                        <p className="text-xs uppercase font-bold text-slate-500 mt-2 tracking-widest">Graduating Students</p>
                    </div>
                    <div className="w-[1px] bg-slate-800 h-16 self-center" />
                    <div>
                        <p className="text-4xl font-black text-white">{alumniCount}</p>
                        <p className="text-xs uppercase font-bold text-slate-500 mt-2 tracking-widest">Global Alumni</p>
                    </div>
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-slate-900/50 backdrop-blur-md border border-slate-800 shadow-2xl relative overflow-hidden group flex flex-col justify-center items-center text-center">
                    <div className="p-4 rounded-full bg-slate-800 mb-6 border border-slate-700">
                        <Settings className="h-10 w-10 text-slate-400" />
                    </div>
                    <h4 className="text-xl font-bold text-white">System Logs & Settings</h4>
                    <p className="text-slate-500 mt-4 max-w-sm font-medium">
                        System is running securely. The portal currently has {events.length} upcoming events listed.
                    </p>
                </div>
                </div>
            </>
        )}

        {/* User Management */}
        {activeTab === "User Management" && (
            <section>
                <header className="mb-12">
                  <h1 className="text-4xl font-extrabold tracking-tight text-white">User Management</h1>
                  <p className="text-slate-400 mt-2 text-lg">Manage and remove registered users from the portal.</p>
                </header>
                
                <div className="p-8 rounded-3xl bg-slate-950/80 border border-slate-800 shadow-2xl overflow-x-auto">
                    <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-sm font-bold uppercase tracking-widest">
                        <th className="pb-4 pl-4">Name</th>
                        <th className="pb-4">Role</th>
                        <th className="pb-4">Email</th>
                        <th className="pb-4">Dept / Domain</th>
                        <th className="pb-4 pr-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {users.map((user, i) => (
                        <tr key={i} className="hover:bg-slate-900 transition-colors group">
                            <td className="py-5 pl-4 flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${user.userType === 'student' ? 'bg-blue-500/10' : 'bg-rose-500/10'}`}>
                                {user.userType === 'student' ? <GraduationCap className="h-4 w-4 text-blue-500" /> : <Users className="h-4 w-4 text-rose-500" />}
                            </div>
                            <span className="font-bold text-white">{user.name}</span>
                            </td>
                            <td className="py-5">
                            <span className={`text-xs font-black uppercase tracking-tighter px-2 py-1 rounded-md ${user.userType === 'student' ? 'bg-blue-600/20 text-blue-400' : 'bg-rose-600/20 text-rose-400'}`}>
                                {user.userType}
                            </span>
                            </td>
                            <td className="py-5 text-slate-400 font-medium">{user.email}</td>
                            <td className="py-5 text-slate-300 font-bold">{user.department || user.domain || "-"}</td>
                            <td className="py-5 pr-4 text-right flex justify-end">
                                {user.userType !== 'admin' && user._id && (
                                   <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      onClick={() => handleDeleteUser(user._id, user.name)}
                                      className="text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                                   >
                                      <Trash2 className="h-4 w-4" />
                                   </Button>
                                )}
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
            </section>
        )}

        {/* Event Management */}
        {activeTab === "Event Management" && (
            <section>
                <header className="mb-12 flex justify-between items-end">
                  <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white">Event Management</h1>
                    <p className="text-slate-400 mt-2 text-lg">Create, edit, and remove upcoming events visible to users.</p>
                  </div>
                  <Button 
                    onClick={() => {
                        setEditingEventId(null);
                        setEventForm({ title: "", date: "", type: "Technical" });
                        setShowEventForm(!showEventForm);
                    }}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold h-12 px-6"
                  >
                    <Plus className="mr-2 h-5 w-5" /> 
                    {showEventForm ? "Cancel Event Editor" : "New Event"}
                  </Button>
                </header>

                {showEventForm && (
                   <div className="mb-10 p-8 rounded-3xl bg-slate-900/80 border border-slate-700 shadow-2xl animate-in slide-in-from-top-4">
                      <h3 className="text-xl font-bold text-white mb-6">
                          {editingEventId ? 'Edit Event' : 'Create New Event'}
                      </h3>
                      <form onSubmit={handleSaveEvent} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-400">Event Title</label>
                             <Input 
                                required
                                value={eventForm.title}
                                onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                                placeholder="E.g., Tech Symposium" 
                                className="bg-slate-950 border-slate-800 text-white" 
                             />
                         </div>
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-400">Date (e.g., May 20, 2026)</label>
                             <Input 
                                required
                                value={eventForm.date}
                                onChange={(e) => setEventForm({...eventForm, date: e.target.value})}
                                placeholder="E.g., May 20, 2026" 
                                className="bg-slate-950 border-slate-800 text-white" 
                             />
                         </div>
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-400">Event Type/Category</label>
                             <Input 
                                required
                                value={eventForm.type}
                                onChange={(e) => setEventForm({...eventForm, type: e.target.value})}
                                placeholder="E.g., Networking" 
                                className="bg-slate-950 border-slate-800 text-white" 
                             />
                         </div>
                         <div className="md:col-span-3 flex justify-end gap-3 mt-2">
                             <Button type="button" variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-800" onClick={() => setShowEventForm(false)}>
                               Cancel
                             </Button>
                             <Button type="submit" className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-8">
                               Save Event
                             </Button>
                         </div>
                      </form>
                   </div>
                )}
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                   {events.map((event) => (
                      <div key={event.id} className="p-7 rounded-3xl bg-slate-950/80 border border-slate-800 shadow-xl group">
                         <div className="flex justify-between items-start mb-4">
                           <span className="text-xs font-black uppercase tracking-widest text-rose-500 px-3 py-1 bg-rose-500/10 rounded-full">{event.type}</span>
                           <div className="flex gap-2">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10" onClick={() => handleEditEvent(event)}>
                                 <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10" onClick={() => handleDeleteEvent(event.id, event.title)}>
                                 <Trash2 className="h-4 w-4" />
                              </Button>
                           </div>
                         </div>
                         <h3 className="text-xl font-bold mt-2 text-white group-hover:text-rose-400 transition-colors uppercase">{event.title}</h3>
                         <div className="flex items-center gap-2 text-slate-500 mt-6 text-sm font-bold">
                           <CalendarDays className="h-4 w-4" />
                           {event.date}
                         </div>
                      </div>
                   ))}
                   {events.length === 0 && (
                       <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-800 rounded-3xl text-slate-500 font-bold">
                          No events currently scheduled. Create one above!
                       </div>
                   )}
                </div>
            </section>
        )}

         {/* Settings Management */}
         {activeTab === "Settings" && (
             <section>
                 <header className="mb-12">
                  <h1 className="text-4xl font-extrabold tracking-tight text-white">System Settings</h1>
                  <p className="text-slate-400 mt-2 text-lg">Manage generic API settings and application branding.</p>
                </header>
                <div className="max-w-xl p-8 rounded-3xl bg-slate-950/80 border border-slate-800 shadow-2xl">
                    <p className="text-slate-400 text-sm font-bold mb-6">Settings features are currently restricted to hardcoded .env variables for security.</p>
                    <div className="space-y-4">
                        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-white text-sm">MongoDB Integration</h4>
                                <p className="text-xs text-slate-500 mt-1">Status: Active</p>
                            </div>
                            <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                        </div>
                        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-white text-sm">LinkedIn OAuth Connect</h4>
                                <p className="text-xs text-slate-500 mt-1">Status: Active</p>
                            </div>
                            <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                        </div>
                         <div className="p-4 rounded-xl border border-slate-800 flex justify-between items-center opacity-50">
                            <div>
                                <h4 className="font-bold text-white text-sm">Email SMTP Services</h4>
                                <p className="text-xs text-slate-500 mt-1">Status: Disabled</p>
                            </div>
                            <div className="h-3 w-3 bg-slate-500 rounded-full"></div>
                        </div>
                    </div>
                </div>
             </section>
         )}
      </main>
    </div>
  );
};

export default AdminDashboard;
