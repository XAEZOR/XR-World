/**
 * Helper to correctly format media URLs.
 * If the path is a full HTTP URL (like Cloudinary), it returns it as is.
 * If the path is a legacy local upload (e.g. '/uploads/filename' or 'filename'),
 * it prepends the backend API URL.
 * 
 * @param {string} path - The media path or URL
 * @returns {string|undefined} - Formatted full URL
 */
export const getMediaUrl = (path) => {
  if (!path) return undefined;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;

  // Derive base URL from VITE_API_URL (which is /api, so we remove /api)
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const baseUrl = apiUrl.replace(/\/api$/, '');

  // If it already starts with /uploads/, just prepend baseUrl
  if (path.startsWith('/uploads/')) {
    return `${baseUrl}${path}`;
  }
  
  // If it's just a filename, prepend /uploads/
  return `${baseUrl}/uploads/${path}`;
};
