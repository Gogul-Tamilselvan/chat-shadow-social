
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

interface Gif {
  id: string;
  url: string;
  preview: string;
  title: string;
}

interface GifPickerProps {
  onGifSelect: (gifUrl: string) => void;
}

export function GifPicker({ onGifSelect }: GifPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [gifs, setGifs] = useState<Gif[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trending GIFs when no search query
  useEffect(() => {
    const fetchTrendingGifs = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulating trending GIFs with some placeholder GIFs
        // In a real app, we'd use the GIPHY API here
        const mockTrendingGifs = [
          {
            id: "trend1",
            url: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExeGJiZ2JqZTUwcnJzZXFxN2gyeXEzNG1ha21yNjVla3kwbDZlc3VzYyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0MYGb1LuZ3n7dRnO/giphy.gif",
            preview: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExeGJiZ2JqZTUwcnJzZXFxN2gyeXEzNG1ha21yNjVla3kwbDZlc3VzYyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0MYGb1LuZ3n7dRnO/giphy.gif",
            title: "Happy Dance"
          },
          {
            id: "trend2",
            url: "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbTNxMGE4N2Zid2R0OHB4MDRkdGlwcXY1N2Juc2VvcTh1ZW0wajk3NyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/DKnMqdm9i980E/giphy.gif",
            preview: "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbTNxMGE4N2Zid2R0OHB4MDRkdGlwcXY1N2Juc2VvcTh1ZW0wajk3NyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/DKnMqdm9i980E/giphy.gif",
            title: "Thumbs Up"
          },
          {
            id: "trend3",
            url: "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExYXgyNmJvbGM0Mm1kYWp0ZjVnZGVhenRmeXJjMzVpb2w5aXVvOWkxNCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oKIPsx2VAYAgEHC12/giphy.gif",
            preview: "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExYXgyNmJvbGM0Mm1kYWp0ZjVnZGVhenRmeXJjMzVpb2w5aXVvOWkxNCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oKIPsx2VAYAgEHC12/giphy.gif",
            title: "Hello"
          },
          {
            id: "trend4",
            url: "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExZmxqa2w0Yzg4bTNmNWJsYXVnZ2NuMnNpcnRsaWFwNzQxNnYwMmx1aCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7btVRbshbbaC8Ygg/giphy.gif",
            preview: "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExZmxqa2w0Yzg4bTNmNWJsYXVnZ2NuMnNpcnRsaWFwNzQxNnYwMmx1aCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7btVRbshbbaC8Ygg/giphy.gif",
            title: "OK"
          }
        ];
        
        setGifs(mockTrendingGifs);
        
      } catch (err) {
        console.error("Error fetching trending GIFs:", err);
        setError("Failed to fetch trending GIFs");
      } finally {
        setLoading(false);
      }
    };
    
    fetchTrendingGifs();
  }, []);
  
  // Search for GIFs
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Simulate search results with mock data
      // In a real app, we'd use the GIPHY API here
      const mockSearchResults = [
        {
          id: "search1",
          url: "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExanVudTV4dnkyMHVsZGU5NTBzZTV6bzEzcDh5MmRqcXN5ZzBoY2VyNCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oEdva9BUHPIs2SkGk/giphy.gif",
          preview: "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExanVudTV4dnkyMHVsZGU5NTBzZTV6bzEzcDh5MmRqcXN5ZzBoY2VyNCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3oEdva9BUHPIs2SkGk/giphy.gif",
          title: searchQuery + " result 1"
        },
        {
          id: "search2",
          url: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbnh3aDVmOXJ0NWs4cnNyZjN3M3gxdzRkcnQ1MXpvY2lkbGNzOHRzcSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/1xOe0qycqeqA7l1YPe/giphy.gif",
          preview: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbnh3aDVmOXJ0NWs4cnNyZjN3M3gxdzRkcnQ1MXpvY2lkbGNzOHRzcSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/1xOe0qycqeqA7l1YPe/giphy.gif",
          title: searchQuery + " result 2"
        }
      ];
      
      setGifs(mockSearchResults);
      
    } catch (err) {
      console.error(`Error searching for "${searchQuery}":`, err);
      setError(`Failed to search for "${searchQuery}"`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col p-2 max-h-[400px]">
      <form onSubmit={handleSearch} className="flex gap-2 mb-3">
        <Input
          type="text"
          placeholder="Search for GIFs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={loading}>
          <Search className="h-4 w-4" />
        </Button>
      </form>
      
      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner size="md" />
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-4">{error}</div>
      ) : (
        <div className="grid grid-cols-2 gap-2 overflow-y-auto">
          {gifs.map((gif) => (
            <button
              key={gif.id}
              onClick={() => onGifSelect(gif.url)}
              className="rounded overflow-hidden hover:ring-2 hover:ring-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <img
                src={gif.preview}
                alt={gif.title}
                className="w-full h-24 object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
