import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Plus, Trash2, Edit3, Save, X, Video, 
  Settings, Users, LogOut, Upload, Search, Filter,
  Sparkles, Wand2, Lightbulb, RefreshCw, Check, Copy
} from "lucide-react";

const AdminPanel = ({ user, onBack }) => {
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingVideo, setEditingVideo] = useState(null);
  const [isAddingVideo, setIsAddingVideo] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const categories = ["All", "Entertainment", "Sports", "Fails", "Animals", "Stunts", "Extreme Sports", "Comedy", "Amazing", "Viral"];

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await fetch("/api/videos");
      if (res.ok) {
        const data = await res.json();
        setVideos(data.videos || data);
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
    <div className="min-h-screen bg-white text-gray-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-200/30 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-300/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative">
        <header className="border-b border-gray-200 backdrop-blur-xl bg-white/80">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-500 hover:text-purple-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Gallery
              </button>
              <div className="h-6 w-px bg-gray-200" />
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-600" />
                <span className="font-bold text-lg text-gray-900">Admin Panel</span>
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
                <span className="text-sm text-gray-600">
                  {user?.firstName || user?.email || "Admin"}
                </span>
              </div>
              <a
                href="/api/logout"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 border border-gray-200 hover:bg-gray-200 transition-colors text-sm text-gray-700"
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
              <h1 className="text-2xl font-bold text-gray-900">Video Management</h1>
              <p className="text-gray-600">Manage your video library with AI-powered tools</p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsAddingVideo(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 font-semibold text-sm text-white shadow-lg shadow-purple-500/25 transition-all"
            >
              <Plus className="w-5 h-5" />
              Add New Video
            </motion.button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="pl-12 pr-8 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full"
              />
            </div>
          ) : (
            <div className="bg-white rounded-[20px] border border-gray-200 shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Title</th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Category</th>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Description</th>
                      <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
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
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center">
                                <Video className="w-5 h-5 text-white" />
                              </div>
                              <span className="font-medium text-gray-900">{video.title}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-600 border border-purple-200">
                              {video.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm max-w-xs truncate">
                            {video.description}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setEditingVideo(video)}
                                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                                title="Edit video"
                              >
                                <Edit3 className="w-4 h-4 text-gray-600" />
                              </button>
                              <button
                                onClick={() => handleDelete(video.id)}
                                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
                                title="Delete video"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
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
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
  const [isGeneratingUseCases, setIsGeneratingUseCases] = useState(false);
  const [isImprovingTitle, setIsImprovingTitle] = useState(false);
  const [titleSuggestions, setTitleSuggestions] = useState([]);
  const [useCases, setUseCases] = useState(null);
  const [activeTab, setActiveTab] = useState("details");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: video?.id,
    });
  };

  const handleGenerateDescription = async () => {
    if (!formData.title || !formData.category) return;
    setIsGeneratingDescription(true);
    try {
      const res = await fetch("/api/admin/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: formData.title, category: formData.category }),
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setFormData({ ...formData, description: data.description });
      }
    } catch (error) {
      console.error("Error generating description:", error);
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const handleGenerateUseCases = async () => {
    if (!formData.title || !formData.category) return;
    setIsGeneratingUseCases(true);
    try {
      const res = await fetch("/api/admin/ai/generate-use-cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title: formData.title, 
          description: formData.description,
          category: formData.category 
        }),
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUseCases(data);
      }
    } catch (error) {
      console.error("Error generating use cases:", error);
    } finally {
      setIsGeneratingUseCases(false);
    }
  };

  const handleImproveTitle = async () => {
    if (!formData.title || !formData.category) return;
    setIsImprovingTitle(true);
    try {
      const res = await fetch("/api/admin/ai/improve-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: formData.title, category: formData.category }),
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setTitleSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error("Error improving title:", error);
    } finally {
      setIsImprovingTitle(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-white rounded-[20px] border border-gray-200 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-900">
            {video ? "Edit Video" : "Add New Video"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("details")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "details" 
                ? "text-purple-600 border-b-2 border-purple-600 bg-purple-50" 
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Video Details
          </button>
          <button
            onClick={() => setActiveTab("ai")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === "ai" 
                ? "text-purple-600 border-b-2 border-purple-600 bg-purple-50" 
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            AI Tools
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "details" ? (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="flex-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors"
                    placeholder="Enter video title"
                    required
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleImproveTitle}
                    disabled={isImprovingTitle || !formData.title}
                    className="px-4 py-3 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-600 transition-colors disabled:opacity-50"
                    title="Get AI title suggestions"
                  >
                    {isImprovingTitle ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <Wand2 className="w-5 h-5" />
                    )}
                  </motion.button>
                </div>
                {titleSuggestions.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {titleSuggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, title: suggestion });
                          setTitleSuggestions([]);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-sm transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors appearance-none cursor-pointer"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <div className="relative">
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors resize-none"
                    placeholder="Enter video description"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleGenerateDescription}
                    disabled={isGeneratingDescription || !formData.title}
                    className="absolute right-2 bottom-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-purple-500 text-white text-xs font-medium flex items-center gap-1 disabled:opacity-50"
                    title="Generate AI description"
                  >
                    {isGeneratingDescription ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    Generate
                  </motion.button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Video URL</label>
                <input
                  type="url"
                  value={formData.src}
                  onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors"
                  placeholder="https://example.com/video.mp4"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filename</label>
                <input
                  type="text"
                  value={formData.filename}
                  onChange={(e) => setFormData({ ...formData, filename: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors"
                  placeholder="video.mp4"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 rounded-xl bg-gray-100 border border-gray-200 hover:bg-gray-200 font-medium text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 font-medium text-white shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              </div>
            </form>
          ) : (
            <div className="p-6 space-y-6">
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-gray-900">AI-Powered Tools</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Use AI to generate better descriptions, discover use cases, and create hook suggestions for your videos.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Use Cases & Hook Suggestions</h4>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGenerateUseCases}
                    disabled={isGeneratingUseCases || !formData.title}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                  >
                    {isGeneratingUseCases ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lightbulb className="w-4 h-4" />
                    )}
                    Generate Ideas
                  </motion.button>
                </div>

                {useCases ? (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Introduction</h5>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-gray-900">{useCases.introduction}</p>
                        <button
                          onClick={() => copyToClipboard(useCases.introduction)}
                          className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                          title="Copy"
                        >
                          <Copy className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Use Cases</h5>
                      <ul className="space-y-2">
                        {useCases.useCases.map((useCase, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-gray-900">
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>{useCase}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Hook Suggestions</h5>
                      <div className="flex flex-wrap gap-2">
                        {useCases.hookSuggestions.map((hook, idx) => (
                          <button
                            key={idx}
                            onClick={() => copyToClipboard(hook)}
                            className="px-3 py-1.5 rounded-full bg-purple-100 text-purple-700 text-sm font-medium hover:bg-purple-200 transition-colors flex items-center gap-1"
                          >
                            {hook}
                            <Copy className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-xl p-8 border border-gray-200 text-center">
                    <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      Click "Generate Ideas" to get AI-powered use cases and hook suggestions for your video.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  AI suggestions are powered by OpenAI. Generated content may need review before publishing.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AdminPanel;
