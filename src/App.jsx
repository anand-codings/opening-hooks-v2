import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Play, Pause } from "lucide-react";
import videos from "./videos.js";

// Custom Button component
const Button = ({
  children,
  variant = "default",
  size = "default",
  className = "",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
  const variantStyles = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
  };
  const sizeStyles = {
    default: "h-10 py-2 px-4",
    sm: "h-9 px-3 rounded-md",
    icon: "h-10 w-10",
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Custom Card components
const Card = ({ children, className = "", ...props }) => (
  <div
    className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}
    {...props}
  >
    {children}
  </div>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`p-6 pt-0 ${className}`} {...props}>
    {children}
  </div>
);

const CardFooter = ({ children, className = "", ...props }) => (
  <div className={`flex items-center p-6 pt-0 ${className}`} {...props}>
    {children}
  </div>
);

// Custom Tooltip components
const TooltipProvider = ({ children }) => <>{children}</>;

const Tooltip = ({ children }) => (
  <div className="relative inline-block">{children}</div>
);

const TooltipTrigger = ({ children, asChild, ...props }) => (
  <div className="inline-block" {...props}>
    {asChild ? children : <span>{children}</span>}
  </div>
);

const TooltipContent = ({ children }) => (
  <div className="absolute z-50 px-2 py-1 text-sm font-medium text-white bg-gray-900 rounded-md shadow-sm bottom-full mb-2 left-1/2 transform -translate-x-1/2">
    {children}
    <div className="absolute w-2 h-2 bg-gray-900 rotate-45 -bottom-1 left-1/2 transform -translate-x-1/2"></div>
  </div>
);

const VideoCard = ({ video }) => {
  const videoRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.5 },
    );

    if (videoRef.current) {
      observer.observe(videoRef.current);
    }

    return () => {
      if (videoRef.current) {
        observer.unobserve(videoRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isVisible && videoRef.current && isPlaying) {
      videoRef.current
        .play()
        .catch((e) => console.error("Error playing video:", e));
    } else if ((!isVisible || !isPlaying) && videoRef.current) {
      videoRef.current.pause();
    }
  }, [isVisible, isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleDownload = () => {
    if (!video.src) {
      setError("Video source not available");
      return;
    }

    setIsDownloading(true);
    const link = document.createElement("a");
    link.href = video.src;
    link.download = video.filename || "download.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsDownloading(false), 1000); // Simulate download time
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg">
      <CardContent className="p-0">
        <div className="aspect-[9/16] bg-gradient-to-br from-blue-100 to-purple-100 relative group">
          <video
            ref={videoRef}
            src={video.src}
            className="w-full h-full object-cover"
            muted
            loop
            playsInline
          />
          <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:text-gray-200"
                    onClick={handlePlayPause}
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6" />
                    )}
                  </Button>
                </TooltipTrigger>
                {showTooltip && (
                  <TooltipContent>
                    <p>{isPlaying ? "Pause" : "Play"}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-2 p-4">
        <h3 className="font-semibold text-lg text-blue-600">{video.title}</h3>
        <p className="text-sm text-gray-600">{video.description}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2 border-blue-500 text-blue-500 hover:bg-blue-50"
          onClick={handleDownload}
          disabled={!video.src || isDownloading}
        >
          {isDownloading ? (
            "Downloading..."
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Download
            </>
          )}
        </Button>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </CardFooter>
    </Card>
  );
};

export default function Component() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", ...new Set(videos.map((video) => video.category))];

  const filteredVideos =
    selectedCategory === "All"
      ? videos
      : videos.filter((video) => video.category === selectedCategory);

  return (
    <div className="container mx-auto p-4 bg-gray-50">
      <h1 className="text-4xl font-bold mb-8 text-center text-blue-600">
        Vertical Video Gallery
      </h1>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "default" : "outline"}
              className={`${selectedCategory === category ? "bg-blue-500 text-white" : "text-blue-500"}`}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredVideos.map((video) => (
            <motion.div
              key={video.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <VideoCard video={video} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
