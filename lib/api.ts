export interface MediaItem {
  mediaKey: string;
  isOwned: boolean;
  type: string;
  timestamp: string;
  url?: string;
  dedupKey?: string;
}

// Ensure window.gptkApi is recognized by TS
declare global {
  interface Window {
    gptkApi: any;
  }
}

export class API {
  static async getItems(nextPageId: string | null = null): Promise<{ items: MediaItem[], nextPageId: string | null }> {
    if (!window.gptkApi) {
      console.warn("gptkApi not found on window");
      return { items: [], nextPageId: null };
    }
    try {
      const page = await window.gptkApi.getItemsByUploadedDate(nextPageId);
      
      // Fetch full info for items to get dedupKey and high-res URL
      const itemsWithInfo = await Promise.all(
        page.items.map(async (item: any) => {
          try {
            const info = await window.gptkApi.getItemInfoExt(item.mediaKey);
            return {
              ...item,
              dedupKey: info.dedupKey,
              // Attempt to construct a URL for the image view, if gptk provides it or we can guess
              url: `https://lh3.googleusercontent.com/d/${item.mediaKey}=w2048-h2048` // Example generic photo URL, might need adjustment based on GPTK output
            }
          } catch (e) {
            console.error("Failed to fetch info for", item.mediaKey, e);
            return item;
          }
        })
      );
      
      return { items: itemsWithInfo, nextPageId: page.nextPageId };
    } catch (error) {
      console.error("Failed to fetch items:", error);
      return { items: [], nextPageId: null };
    }
  }

  static async trashItem(dedupKey: string): Promise<boolean> {
    if (!window.gptkApi) return false;
    try {
      await window.gptkApi.moveItemsToTrash([dedupKey]);
      return true;
    } catch (error) {
      console.error("Failed to trash item:", error);
      return false;
    }
  }
}
