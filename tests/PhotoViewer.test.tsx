import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { PhotoViewer } from "../components/PhotoViewer";
import { API } from "../lib/api";

// Mock the API wrapper
vi.mock("../lib/api", () => ({
  API: {
    getItems: vi.fn(),
    trashItem: vi.fn()
  }
}));

describe("PhotoViewer", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should show loading state initially", () => {
    (API.getItems as any).mockResolvedValueOnce(new Promise(() => {})); // Never resolves
    render(<PhotoViewer />);
    expect(screen.getByText("Loading photos from library...")).toBeInTheDocument();
  });

  it("should display empty state when no photos found", async () => {
    (API.getItems as any).mockResolvedValueOnce({ items: [], nextPageId: null });
    render(<PhotoViewer />);
    await waitFor(() => {
      expect(screen.getByText("No photos found.")).toBeInTheDocument();
    });
  });

  it("should render main photo and next photos", async () => {
    (API.getItems as any).mockResolvedValueOnce({
      items: [
        { mediaKey: "1", url: "photo1.jpg" },
        { mediaKey: "2", url: "photo2.jpg" },
        { mediaKey: "3", url: "photo3.jpg" }
      ],
      nextPageId: null
    });

    render(<PhotoViewer />);

    await waitFor(() => {
      expect(screen.getByText("Photo 1 of 3")).toBeInTheDocument();
    });

    const mainPhoto = screen.getByAltText("Current") as HTMLImageElement;
    expect(mainPhoto.src).toContain("photo1.jpg");

    const nextPhoto1 = screen.getByAltText("Next 1") as HTMLImageElement;
    expect(nextPhoto1.src).toContain("photo2.jpg");

    const nextPhoto2 = screen.getByAltText("Next 2") as HTMLImageElement;
    expect(nextPhoto2.src).toContain("photo3.jpg");
  });
});
