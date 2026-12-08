import { normalizeImageSource } from "./imageSource";

describe("normalizeImageSource", () => {
  it("wraps a raw JPEG base64 payload as a data URL", () => {
    const rawImage = "/9j/4AAQSkZJRg==";

    expect(normalizeImageSource(rawImage)).toBe(
      `data:image/jpeg;base64,${rawImage}`
    );
  });

  it("recognizes raw PNG and WebP base64 payloads", () => {
    expect(normalizeImageSource("iVBORw0KGgoAAA=")).toBe(
      "data:image/png;base64,iVBORw0KGgoAAA="
    );
    expect(normalizeImageSource("UklGRg==")).toBe(
      "data:image/webp;base64,UklGRg=="
    );
  });

  it("leaves existing image URLs and unknown paths unchanged", () => {
    const imageUrl = "https://images.example.com/generated.jpg";
    const dataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

    expect(normalizeImageSource(imageUrl)).toBe(imageUrl);
    expect(normalizeImageSource(dataUrl)).toBe(dataUrl);
    expect(normalizeImageSource("/images/generated.jpg")).toBe(
      "/images/generated.jpg"
    );
  });
});
