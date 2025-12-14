import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Plus, Trash2, Edit3, Save, X, Video, 
  Settings, Users, LogOut, Upload, Search, Filter
} from "lucide-react";

const AdminPanel = ({ user, onBack }) => {
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingVideo, setEditingVideo] = useState(null);
  const [isAddingVideo, setIsAddingVideo] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const categories = ["All", "Nature", "Urban", "Abstract", "People", "Technology", "Business"];

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await fetch("/api/videos");
      if (res.ok) {
        const data = await res.json();
        setVideos(data);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    
    try {
      const res = await fetch(`/api/admin/videos/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setVideos(videos.filter(v => v.id !== id));
      }
    } catch (error) {
      console.error("Error deleting video:", error);
    }
  };

  const handleSave = async (videoData) => {
    try {
      const isNew = !videoData.id;
      const url = isNew ? "/api/admin/videos" : `/api/admin/videos/${videoData.id}`;
      const method = isNew ? "POST" : "PUT";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(videoData),
        credentials: "include",
      });
      
      if (res.ok) {
        const savedVideo = await res.json();
        if (isNew) {
          setVideos([savedVideo, ...videos]);
        } else {
          setVideos(videos.map(v => v.id === savedVideo.id ? savedVideo : v));
        }
        setEditingVideo(null);
        setIsAddingVideo(false);
      }
    } catch (error) {
      console.error("Error saving video:", error);
    }
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          video.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "All" || video.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#0C1121] text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-teal-400/20 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-400/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative">
        <header className="border-b border-white/10 backdrop-blur-xl bg-black/20">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Gallery
              </button>
              <div className="h-6 w-px bg-white/20" />
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-teal-400" />
                <span className="font-bold text-lg">Admin Panel</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {user?.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm text-gray-400">
                  {user?.firstName || user?.email || "Admin"}
                </span>
              </div>
              <a
                href="/api/logout"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </a>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold">Video Management</h1>
              <p className="text-gray-400">Manage your video library</p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsAddingVideo(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:from-[#FF7E5F] hover:to-[#FF9A7F] font-semibold text-sm text-[#0C1121] hover:text-white shadow-lg shadow-teal-400/25 transition-all"
            >
              <Plus className="w-5 h-5" />
              Add New Video
            </motion.button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#111827] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 transition-colors"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="pl-12 pr-8 py-3 rounded-xl bg-[#111827] border border-white/10 text-white focus:outline-none focus:border-teal-400 transition-colors appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-gray-900">{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full"
              />
            </div>
          ) : (
            <div className="bg-[#111827] rounded-[20px] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Title</th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Category</th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Description</th>
                      <th className="text-right px-6 py-4 text-sm font-semibold text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVideos.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                          {videos.length === 0 ? "No videos yet. Add your first video!" : "No videos match your search."}
                        </td>
                      </tr>
                    ) : (
                      filteredVideos.map((video) => (
                        <motion.tr
                          key={video.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-400 flex items-center justify-center">
                                <Video className="w-5 h-5 text-[#0C1121]" />
                              </div>
                              <span className="font-medium">{video.title}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-teal-400/20 to-cyan-400/20 border border-teal-400/30">
                              {video.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-400 text-sm max-w-xs truncate">
                            {video.description}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setEditingVideo(video)}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                              >
                                <Edit3 className="w-4 h-4 text-gray-400" />
                              </button>
                              <button
                                onClick={() => handleDelete(video.id)}
                                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      <AnimatePresence>
        {(editingVideo || isAddingVideo) && (
          <VideoEditModal
            video={editingVideo}
            categories={categories.filter(c => c !== "All")}
            onSave={handleSave}
            onClose={() => {
              setEditingVideo(null);
              setIsAddingVideo(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const VideoEditModal = ({ video, categories, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    title: video?.title || "",
    description: video?.description || "",
    category: video?.category || categories[0],
    src: video?.src || "",
    filename: video?.filename || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: video?.id,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#111827] rounded-[20px] border border-white/10 overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-bold">
            {video ? "Edit Video" : "Add New Video"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#0C1121] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 transition-colors"
              placeholder="Enter video title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#0C1121] border border-white/10 text-white focus:outline-none focus:border-teal-400 transition-colors appearance-none cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-gray-900">{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-[#0C1121] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 transition-colors resize-none"
              placeholder="Enter video description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Video URL</label>
            <input
              type="url"
              value={formData.src}
              onChange={(e) => setFormData({ ...formData, src: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#0C1121] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 transition-colors"
              placeholder="https://example.com/video.mp4"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Filename</label>
            <input
              type="text"
              value={formData.filename}
              onChange={(e) => setFormData({ ...formData, filename: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-[#0C1121] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 transition-colors"
              placeholder="video.mp4"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:from-[#FF7E5F] hover:to-[#FF9A7F] font-medium text-[#0C1121] hover:text-white shadow-lg shadow-teal-400/25 transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AdminPanel;
