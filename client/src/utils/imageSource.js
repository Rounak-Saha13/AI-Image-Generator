const RAW_IMAGE_FORMATS = [
  [/^\/9j\/[A-Za-z0-9+/]+={0,2}$/, "jpeg"],
  [/^iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/, "png"],
  [/^R0lGOD[A-Za-z0-9+/]*={0,2}$/, "gif"],
  [/^UklGR[A-Za-z0-9+/]*={0,2}$/, "webp"],
];

export const normalizeImageSource = (imageSource) => {
  if (typeof imageSource !== "string") return "";

  const source = imageSource.trim();
  if (!source) return "";
  if (/^(?:https?:\/\/|data:image\/|blob:)/i.test(source)) return source;

  const compactSource = source.replace(/\s/g, "");
  const matchingFormat = RAW_IMAGE_FORMATS.find(([signature]) =>
    signature.test(compactSource)
  );

  return matchingFormat
    ? `data:image/${matchingFormat[1]};base64,${compactSource}`
    : source;
};
