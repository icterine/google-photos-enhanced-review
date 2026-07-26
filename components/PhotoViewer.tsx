import React, { useEffect, useState } from "react";
import { API, MediaItem } from "~lib/api";

export const PhotoViewer = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [nextPageId, setNextPageId] = useState<string | null>(null);

  const fetchPhotos = async (pageId: string | null = null) => {
    setLoading(true);
    const result = await API.getItems(pageId);
    setItems(prev => [...prev, ...result.items]);
    setNextPageId(result.nextPageId);
    setLoading(false);
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleDelete = async (index: number) => {
    const item = items[index];
    if (item && item.dedupKey) {
      const success = await API.trashItem(item.dedupKey);
      if (success) {
        // Remove item from state
        setItems(prev => {
          const newItems = [...prev];
          newItems.splice(index, 1);
          return newItems;
        });
        
        // Adjust index if we deleted the current photo and it was the last one
        if (index === currentIndex && index >= items.length - 1) {
           setCurrentIndex(Math.max(0, index - 1));
        }
      }
    } else {
      console.error("No dedupKey found for item", item);
    }
  };

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
    // Fetch more if we are near the end
    if (currentIndex >= items.length - 3 && nextPageId) {
      fetchPhotos(nextPageId);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  if (loading && items.length === 0) {
    return <div className="loading-state">Loading photos from library...</div>;
  }

  if (items.length === 0) {
    return <div className="empty-state">No photos found.</div>;
  }

  const currentPhoto = items[currentIndex];
  // Next 2 photos
  const nextPhotos = items.slice(currentIndex + 1, currentIndex + 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
      <div className="photo-viewer-layout">
        {/* Main Photo */}
        <div className="main-photo-pane">
          {currentPhoto && (
            <div className="photo-card" style={{ width: '100%', height: '100%' }}>
              <img src={currentPhoto.url || ""} alt="Current" />
              <button 
                className="delete-btn"
                onClick={() => handleDelete(currentIndex)}
              >
                Delete Photo
              </button>
            </div>
          )}
        </div>

        {/* Next Photos Side Panel */}
        <div className="next-photos-pane">
          {nextPhotos.map((photo, idx) => {
            const actualIndex = currentIndex + 1 + idx;
            return (
              <div key={actualIndex} className="photo-card" style={{ flex: 1, minHeight: '200px' }}>
                <img src={photo.url || ""} alt={`Next ${idx + 1}`} />
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(actualIndex)}
                >
                  Delete
                </button>
              </div>
            );
          })}
          {nextPhotos.length === 0 && !loading && (
             <div className="empty-state" style={{ height: '200px' }}>End of line</div>
          )}
        </div>
      </div>
      
      <div className="controls-bar">
        <button onClick={handlePrev} disabled={currentIndex === 0}>Previous</button>
        <span style={{ alignSelf: 'center' }}>Photo {currentIndex + 1} of {items.length}</span>
        <button onClick={handleNext} disabled={currentIndex >= items.length - 1 && !nextPageId}>Next</button>
      </div>
    </div>
  );
};
