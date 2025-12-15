import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Play, Pause, Sparkles, Zap, TrendingUp, Mail, ChevronLeft, ChevronRight, ArrowLeft, Shield, Lock, Eye, Share2, ExternalLink, Settings } from "lucide-react";
import staticVideos from "./videos.js";
import { useAuth } from "./hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import AdminPanel from "./components/AdminPanel";

const VIDEOS_PER_PAGE = 12;

const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

const findVideoBySlug = (slug, videoList) => {
  return videoList.find(v => generateSlug(v.title) === slug);
};

const VideoCard = ({ video, index, onVideoClick }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleDownload = (e) => {
    e.stopPropagation();
    if (!video.src) return;
    setIsDownloading(true);
    const link = document.createElement("a");
    link.href = video.src;
    link.download = video.filename || "download.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsDownloading(false), 1000);
  };

  const thumbnailSrc = video.thumbnailUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.23, 1, 0.32, 1] }}
      className="group relative cursor-pointer"
      onClick={() => onVideoClick(video)}
    >
      <div className="relative rounded-[20px] overflow-hidden bg-white border border-gray-200 shadow-lg transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-xl group-hover:border-purple-300">
        <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-purple-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl" />
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="aspect-[9/16] relative overflow-hidden bg-gradient-to-br from-purple-100 to-purple-50">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
          )}
          
          {thumbnailSrc && !imageError ? (
            <img
              src={thumbnailSrc}
              alt={video.title}
              className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-200 to-purple-100">
              <Play className="w-16 h-16 text-purple-400" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl opacity-80 group-hover:opacity-100 transition-opacity"
            >
              <Play className="w-6 h-6 md:w-7 md:h-7 ml-0.5" />
            </motion.div>
          </div>

          <div className="absolute top-3 left-3">
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 + 0.2 }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg"
            >
              {video.category}
            </motion.span>
          </div>

          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs">
              <Eye className="w-3 h-3" />
              <span>View</span>
            </div>
          </div>
        </div>

        <div className="p-5 relative">
          <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1 group-hover:text-purple-600 transition-all duration-300">
            {video.title}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-2 mb-4">
            {video.description}
          </p>
          
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownload}
            disabled={!video.src || isDownloading}
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          >
            {isDownloading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const SmallVideoCard = ({ video, index, onVideoClick }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const thumbnailSrc = video.thumbnailUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group cursor-pointer"
      onClick={() => onVideoClick(video)}
    >
      <div className="relative rounded-xl overflow-hidden bg-white border border-gray-200 shadow-md transition-all duration-200 group-hover:shadow-lg group-hover:border-purple-300">
        <div className="aspect-[9/16] relative overflow-hidden bg-gradient-to-br from-purple-100 to-purple-50">
          {!imageLoaded && !imageError && thumbnailSrc && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
            </div>
          )}
          
          {thumbnailSrc && !imageError ? (
            <img
              src={thumbnailSrc}
              alt={video.title}
              className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-200 to-purple-100">
              <Play className="w-8 h-8 text-purple-400" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          
          <div className="absolute inset-0 flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity">
            <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white">
              <Play className="w-4 h-4 ml-0.5" />
            </div>
          </div>

          <div className="absolute bottom-2 left-2 right-2">
            <h3 className="font-semibold text-xs text-white line-clamp-2 drop-shadow-lg">
              {video.title}
            </h3>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const VideoDetailPage = ({ video, onBack, onVideoClick }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: relatedData } = useQuery({
    queryKey: ["/api/videos", "related", video.category],
    queryFn: async () => {
      const res = await fetch(`/api/videos?category=${encodeURIComponent(video.category)}&limit=13`);
      if (!res.ok) return { videos: [] };
      return res.json();
    },
    staleTime: 30000,
  });

  const relatedVideos = (relatedData?.videos || [])
    .filter(v => v.id !== video.id)
    .slice(0, 12);

  useEffect(() => {
    document.title = `${video.title} | Opening Hooks`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [video]);

  const handleDownload = () => {
    if (!video.src) return;
    setIsDownloading(true);
    const link = document.createElement("a");
    link.href = video.src;
    link.download = video.filename || "download.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsDownloading(false), 1000);
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: video.title, text: video.description, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-200/30 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-300/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onBack}
          className="flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Gallery
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative aspect-[9/16] max-w-md mx-auto rounded-[20px] overflow-hidden bg-white border border-gray-200 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-purple-800/20" />
              <video
                ref={videoRef}
                src={video.src}
                className="w-full h-full object-cover"
                loop
                playsInline
                webkit-playsinline="true"
                x5-playsinline="true"
                onClick={handlePlayPause}
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePlayPause}
                  className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl"
                >
                  {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 ml-1" />}
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 border border-purple-200 mb-6 w-fit">
              <span className="text-sm font-medium text-purple-600">{video.category}</span>
            </span>

            <h1 className="text-4xl md:text-5xl font-black mb-6 text-gray-900">
              {video.title}
            </h1>

            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              {video.description}
            </p>

            <div className="flex flex-wrap gap-4 mb-8">
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDownload}
                disabled={!video.src || isDownloading}
                className="flex-1 min-w-[200px] py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white shadow-lg shadow-purple-500/25 disabled:opacity-50 transition-all"
              >
                {isDownloading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Download Video
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleShare}
                className="py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gray-100 border border-gray-200 hover:bg-gray-200 text-gray-700 transition-all"
              >
                <Share2 className="w-5 h-5" />
                Share
              </motion.button>
            </div>

            <div className="p-6 rounded-[20px] bg-gray-50 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">Video Details</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="text-gray-500">Category:</span> {video.category}</p>
                <p><span className="text-gray-500">Format:</span> {video.filename?.split('.').pop()?.toUpperCase() || 'MP4'}</p>
                <p><span className="text-gray-500">Orientation:</span> Vertical (9:16)</p>
              </div>
            </div>
          </motion.div>
        </div>

        {relatedVideos.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-20"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">More in {video.category}</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {relatedVideos.map((relatedVideo, index) => (
                <SmallVideoCard
                  key={relatedVideo.id}
                  video={relatedVideo}
                  index={index}
                  onVideoClick={onVideoClick}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const CategoryPill = ({ category, isSelected, onClick, index }) => (
  <motion.button
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.03, duration: 0.4 }}
    whileHover={{ scale: 1.05, y: -2 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`relative px-5 py-2.5 rounded-full font-medium text-sm whitespace-nowrap transition-all duration-300 ${
      isSelected
        ? "text-white"
        : "text-gray-600 hover:text-purple-600 bg-gray-100 hover:bg-purple-50 border border-gray-200"
    }`}
  >
    {isSelected && (
      <motion.div
        layoutId="activeCategory"
        className="absolute inset-0 bg-gradient-to-r from-purple-600 to-purple-500 rounded-full shadow-lg shadow-purple-500/30"
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      />
    )}
    <span className="relative z-10">{category}</span>
  </motion.button>
);

const EmailSignup = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus("success");
    setEmail("");
    setTimeout(() => setStatus(""), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="max-w-xl mx-auto mt-10"
    >
      <div className="relative p-6 rounded-[20px] bg-purple-50 border border-purple-100">
        <div className="absolute inset-0 rounded-[20px] bg-gradient-to-r from-purple-100/50 to-purple-50/50" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Mail className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Get Exclusive Content</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">Subscribe to receive new videos and creator tips directly in your inbox.</p>
          
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-colors"
              required
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white shadow-lg shadow-purple-500/25 transition-all"
            >
              Subscribe
            </motion.button>
          </form>
          
          {status === "success" && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-sm text-green-400"
            >
              Thanks for subscribing! Check your inbox soon.
            </motion.p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const getPageNumbers = () => {
    const pages = [];
    const showPages = 5;
    let start = Math.max(1, currentPage - Math.floor(showPages / 2));
    let end = Math.min(totalPages, start + showPages - 1);
    
    if (end - start + 1 < showPages) {
      start = Math.max(1, end - showPages + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center gap-2 mt-12"
    >
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-3 rounded-xl bg-gray-100 border border-gray-200 text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </motion.button>

      <div className="flex gap-2">
        {getPageNumbers().map((page) => (
          <motion.button
            key={page}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onPageChange(page)}
            className={`w-11 h-11 rounded-xl font-semibold text-sm transition-all ${
              currentPage === page
                ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/30"
                : "bg-gray-100 border border-gray-200 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {page}
          </motion.button>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-3 rounded-xl bg-gray-100 border border-gray-200 text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-200 transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </motion.button>
    </motion.div>
  );
};

const LegalPage = ({ title, icon: Icon, children, onBack }) => (
  <div className="min-h-screen bg-white text-gray-900">
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-200/30 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-300/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
    </div>
    
    <div className="relative max-w-4xl mx-auto px-6 py-16">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Gallery
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{title}</h1>
        </div>

        <div className="prose prose-lg max-w-none">
          <div className="p-8 rounded-[20px] bg-gray-50 border border-gray-200 shadow-lg">
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  </div>
);

const TermsOfService = ({ onBack }) => (
  <LegalPage title="Terms of Service" icon={Shield} onBack={onBack}>
    <p className="text-gray-500 mb-6"><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>
    
    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
    <p className="text-gray-600 mb-4">By accessing or using this website ("Service"), you agree to be bound by these Terms of Service. If you do not agree to all terms, you must not use this Service. We reserve the right to modify these terms at any time without prior notice.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Use License and Restrictions</h2>
    <p className="text-gray-600 mb-4">Permission is granted to temporarily view the materials on this website for personal, non-commercial use only. This license does not include: modifying or copying materials; using materials for commercial purposes; attempting to reverse engineer any software; removing any copyright or proprietary notations; or transferring materials to another person.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Disclaimer of Warranties</h2>
    <p className="text-gray-600 mb-4">THE MATERIALS ON THIS WEBSITE ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS. WE MAKE NO WARRANTIES, EXPRESSED OR IMPLIED, AND HEREBY DISCLAIM ALL WARRANTIES INCLUDING, WITHOUT LIMITATION, IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR COURSE OF PERFORMANCE. We do not warrant that the Service will be uninterrupted, secure, or error-free.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Limitation of Liability</h2>
    <p className="text-gray-600 mb-4">IN NO EVENT SHALL WE, OUR DIRECTORS, EMPLOYEES, PARTNERS, AGENTS, SUPPLIERS, OR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR ACCESS TO OR USE OF OR INABILITY TO ACCESS OR USE THE SERVICE. OUR TOTAL LIABILITY SHALL NOT EXCEED ONE HUNDRED DOLLARS ($100).</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Indemnification</h2>
    <p className="text-gray-600 mb-4">You agree to defend, indemnify, and hold harmless our company, its officers, directors, employees, and agents from any claims, damages, obligations, losses, liabilities, costs, or debt arising from: your use of and access to the Service; your violation of any term of these Terms; your violation of any third-party right; or any claim that your content caused damage to a third party.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. User Content</h2>
    <p className="text-gray-600 mb-4">Any content you submit, post, or display is your sole responsibility. We do not claim ownership of your content, but you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and distribute such content. We may remove any content at our sole discretion without notice.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">7. Prohibited Activities</h2>
    <p className="text-gray-600 mb-4">You may not: use the Service for any illegal purpose; harass, abuse, or harm others; interfere with or disrupt the Service; attempt to gain unauthorized access; use automated systems to access the Service; collect user information without consent; or engage in any activity that could damage our reputation.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">8. Termination</h2>
    <p className="text-gray-600 mb-4">We may terminate or suspend your access immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach these Terms. Upon termination, your right to use the Service will cease immediately.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">9. Governing Law and Jurisdiction</h2>
    <p className="text-gray-600 mb-4">These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which we operate, without regard to conflict of law provisions. Any legal action must be brought exclusively in courts located within our jurisdiction. You waive any objections to such venue.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">10. Severability</h2>
    <p className="text-gray-600 mb-4">If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary so that these Terms will otherwise remain in full force and effect.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">11. Entire Agreement</h2>
    <p className="text-gray-600 mb-4">These Terms constitute the entire agreement between you and us regarding the Service and supersede all prior agreements and understandings.</p>
  </LegalPage>
);

const PrivacyPolicy = ({ onBack }) => (
  <LegalPage title="Privacy Policy" icon={Lock} onBack={onBack}>
    <p className="text-gray-500 mb-6"><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Information We Collect</h2>
    <p className="text-gray-600 mb-4">We may collect information you provide directly, including email addresses for newsletter subscriptions. We also automatically collect certain information when you visit, including IP address, browser type, device information, pages visited, and time spent on pages. We may use cookies and similar tracking technologies.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. How We Use Your Information</h2>
    <p className="text-gray-600 mb-4">We use collected information to: provide and maintain our Service; send newsletters and marketing communications; analyze usage and improve our Service; detect and prevent fraud; and comply with legal obligations. We may use aggregated, anonymized data for any purpose.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Information Sharing and Disclosure</h2>
    <p className="text-gray-600 mb-4">We may share your information with: service providers who assist in operating our Service; business partners for joint marketing efforts; law enforcement when required by law; and in connection with a merger, acquisition, or sale of assets. We do not sell your personal information to third parties.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Data Security</h2>
    <p className="text-gray-600 mb-4">We implement reasonable security measures to protect your information. However, NO METHOD OF TRANSMISSION OVER THE INTERNET OR ELECTRONIC STORAGE IS 100% SECURE. We cannot guarantee absolute security of your data. You acknowledge that you provide information at your own risk.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Data Retention</h2>
    <p className="text-gray-600 mb-4">We retain your information for as long as necessary to fulfill the purposes described in this policy, unless a longer retention period is required by law. We may retain anonymized information indefinitely.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Your Rights</h2>
    <p className="text-gray-600 mb-4">Depending on your jurisdiction, you may have rights to: access your personal information; correct inaccurate data; delete your data; object to processing; and data portability. To exercise these rights, contact us. We may require verification of your identity.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">7. Cookies and Tracking</h2>
    <p className="text-gray-600 mb-4">We use cookies and similar technologies to enhance your experience. By using our Service, you consent to our use of cookies. You can configure your browser to refuse cookies, but some features may not function properly.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">8. Third-Party Links</h2>
    <p className="text-gray-600 mb-4">Our Service may contain links to third-party websites. We are not responsible for the privacy practices of these sites. We encourage you to read their privacy policies before providing any information.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">9. Children's Privacy</h2>
    <p className="text-gray-600 mb-4">Our Service is not directed to children under 13 (or 16 in certain jurisdictions). We do not knowingly collect personal information from children. If we become aware that we have collected such information, we will delete it promptly.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">10. International Data Transfers</h2>
    <p className="text-gray-600 mb-4">Your information may be transferred to and maintained on servers located outside your jurisdiction where data protection laws may differ. By using our Service, you consent to such transfers.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">11. Changes to This Policy</h2>
    <p className="text-gray-600 mb-4">We may update this Privacy Policy at any time. We will notify you of any changes by posting the new policy on this page. Your continued use of the Service after changes constitutes acceptance of the updated policy.</p>

    <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">12. Contact Us</h2>
    <p className="text-gray-600 mb-4">If you have any questions about this Privacy Policy, please contact us through the contact information provided on our website.</p>
  </LegalPage>
);

export default function Component() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentView, setCurrentView] = useState("gallery");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const skipHashChangeRef = useRef(false);
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  
  const { data: paginatedData, isLoading: videosLoading } = useQuery({
    queryKey: ["/api/videos", currentPage, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: VIDEOS_PER_PAGE.toString(),
        ...(selectedCategory !== "All" && { category: selectedCategory })
      });
      const res = await fetch(`/api/videos?${params}`);
      if (!res.ok) return { videos: [], total: 0, totalPages: 0 };
      return res.json();
    },
    staleTime: 30000,
    keepPreviousData: true,
  });

  const videos = paginatedData?.videos?.length > 0 ? paginatedData.videos : staticVideos;
  const totalPages = paginatedData?.totalPages || Math.ceil(staticVideos.length / VIDEOS_PER_PAGE);
  const totalVideos = paginatedData?.total || staticVideos.length;
  const paginatedVideos = videos;
  
  const categories = ["All", "Entertainment", "Sports", "Fails", "Animals", "Stunts", "Extreme Sports", "Comedy", "Amazing", "Viral"];

  useEffect(() => {
    const handleHashChange = () => {
      // Skip if we're doing programmatic navigation (video already set)
      if (skipHashChangeRef.current) {
        skipHashChangeRef.current = false;
        return;
      }
      
      const hash = window.location.hash;
      if (hash.startsWith('#/video/')) {
        setCurrentView("video");
        const slug = hash.replace('#/video/', '');
        const allVideos = paginatedData?.videos?.length > 0 ? paginatedData.videos : staticVideos;
        const video = findVideoBySlug(slug, allVideos);
        if (video) {
          setSelectedVideo(video);
        }
      } else if (hash === '#/terms') {
        setCurrentView("terms");
      } else if (hash === '#/privacy') {
        setCurrentView("privacy");
      } else if (hash === '#/admin') {
        setCurrentView("admin");
      } else {
        setCurrentView("gallery");
        setSelectedVideo(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [paginatedData]);

  useEffect(() => {
    if (currentView === "video" && videos.length > 0) {
      const hash = window.location.hash;
      if (hash.startsWith('#/video/')) {
        const slug = hash.replace('#/video/', '');
        const video = findVideoBySlug(slug, videos);
        if (video) {
          setSelectedVideo(video);
        }
      }
    }
  }, [currentView, videos]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
    setCurrentView("video");
    skipHashChangeRef.current = true;
    const slug = generateSlug(video.title);
    window.location.hash = `/video/${slug}`;
  };

  const handleBack = () => {
    window.location.hash = '';
  };

  const handleTermsClick = () => {
    window.location.hash = '/terms';
  };

  const handlePrivacyClick = () => {
    window.location.hash = '/privacy';
  };

  if (currentView === "video" && selectedVideo) {
    return <VideoDetailPage video={selectedVideo} onBack={handleBack} onVideoClick={handleVideoClick} />;
  }

  if (currentView === "terms") {
    return <TermsOfService onBack={handleBack} />;
  }

  if (currentView === "privacy") {
    return <PrivacyPolicy onBack={handleBack} />;
  }

  if (currentView === "admin") {
    if (!isAdmin) {
      return (
        <div className="min-h-screen bg-white text-gray-900 flex items-center justify-center">
          <div className="text-center">
            <Lock className="w-16 h-16 text-purple-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-4">Admin Access Required</h1>
            <p className="text-gray-600 mb-6">Please log in with an admin account to access this page.</p>
            <a
              href="/api/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 font-semibold text-white shadow-lg shadow-purple-500/25"
            >
              Login
            </a>
          </div>
        </div>
      );
    }
    return <AdminPanel user={user} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-200/30 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-300/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-100/30 rounded-full blur-[200px]" />
      </div>

      <div className="relative">
        <header className="relative pt-16 pb-12 px-6">
          <div className="absolute top-4 right-6 flex items-center gap-3">
            {user ? (
              <>
                {isAdmin && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.hash = '/admin'}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-white text-sm font-medium shadow-lg shadow-purple-500/25"
                  >
                    <Settings className="w-4 h-4" />
                    Admin Panel
                  </motion.button>
                )}
                <a
                  href="/api/logout"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 border border-gray-200 hover:bg-gray-200 text-gray-700 text-sm font-medium transition-colors"
                >
                  Logout
                </a>
              </>
            ) : (
              <a
                href="/api/login"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-white text-sm font-medium shadow-lg shadow-purple-500/25 hover:from-purple-700 hover:to-purple-600 transition-all"
              >
                Login
              </a>
            )}
          </div>
          <div className="max-w-7xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 border border-purple-200 mb-6">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-600">Premium Collection</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
                <span className="text-gray-900">
                  Opening
                </span>
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600">
                  Hooks
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
                Discover stunning vertical content. Curated for creators, designed for impact.
              </p>

              <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <span>{totalVideos} Videos</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span>{categories.length - 1} Categories</span>
                </div>
              </div>

              <EmailSignup />
            </motion.div>
          </div>
        </header>

        <div className="sticky top-0 z-50 py-4 px-6 backdrop-blur-xl bg-white/80 border-b border-gray-200">
          <div className="max-w-7xl mx-auto">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map((category, index) => (
                <CategoryPill
                  key={category}
                  category={category}
                  isSelected={selectedCategory === category}
                  onClick={() => handleCategoryChange(category)}
                  index={index}
                />
              ))}
            </div>
          </div>
        </div>

        <main className="relative px-6 py-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <p className="text-gray-500">
                Showing {paginatedVideos.length} of {totalVideos} videos
              </p>
              {totalPages > 0 && (
                <p className="text-gray-500">
                  Page {currentPage} of {totalPages}
                </p>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedCategory}-${currentPage}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {paginatedVideos.map((video, index) => (
                  <VideoCard key={video.id} video={video} index={index} onVideoClick={handleVideoClick} />
                ))}
              </motion.div>
            </AnimatePresence>

            {paginatedVideos.length === 0 && !videosLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <p className="text-gray-500 text-lg">No videos found in this category</p>
              </motion.div>
            )}

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </main>

        <footer className="relative py-12 px-6 border-t border-gray-200">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <p className="text-gray-500 text-sm">
                Crafted with passion for vertical content creators
              </p>
              <div className="flex items-center gap-6">
                <button
                  onClick={handleTermsClick}
                  className="text-gray-500 hover:text-purple-600 text-sm transition-colors"
                >
                  Terms of Service
                </button>
                <button
                  onClick={handlePrivacyClick}
                  className="text-gray-500 hover:text-purple-600 text-sm transition-colors"
                >
                  Privacy Policy
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
