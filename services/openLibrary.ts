
import { SortOption } from '../types';

const BASE_URL = 'https://openlibrary.org';
const COVERS_URL = 'https://covers.openlibrary.org';

export const openLibraryService = {
  searchBooks: async (query: string, sort: SortOption = 'relevance', page: number = 1) => {
    const fields = 'key,title,author_name,first_publish_year,cover_i,edition_count,subject,author_key,language,availability,isbn';
    const response = await fetch(`${BASE_URL}/search.json?q=${encodeURIComponent(query)}&fields=${fields}&limit=20&sort=${sort}&page=${page}`);
    if (!response.ok) throw new Error('Search failed');
    const data = await response.json();
    return data.docs;
  },

  searchAuthors: async (query: string) => {
    const response = await fetch(`${BASE_URL}/search/authors.json?q=${encodeURIComponent(query)}&limit=10`);
    if (!response.ok) throw new Error('Author search failed');
    const data = await response.json();
    return data.docs;
  },

  getBookDetails: async (key: string) => {
    const response = await fetch(`${BASE_URL}${key}.json`);
    if (!response.ok) throw new Error('Book details fetch failed');
    return await response.json();
  },

  getAuthorDetails: async (authorKey: string) => {
    const response = await fetch(`${BASE_URL}/authors/${authorKey}.json`);
    if (!response.ok) throw new Error('Author details fetch failed');
    return await response.json();
  },

  getTrending: async (subject: string = 'fiction', limit: number = 36) => {
    const response = await fetch(`${BASE_URL}/subjects/${subject}.json?limit=${limit}`);
    if (!response.ok) throw new Error('Trending fetch failed');
    const data = await response.json();
    return data.works;
  },

  /**
   * pattern: https://covers.openlibrary.org/b/$key/$value-$size.jpg
   * key can be ISBN, OCLC, LCCN, OLID and ID
   */
  getCoverUrl: (value: string | number | undefined, key: 'id' | 'isbn' | 'olid' | 'lccn' | 'oclc' = 'id', size: 'S' | 'M' | 'L' = 'M') => {
    if (!value) return 'https://picsum.photos/seed/alexandria/200/300?grayscale&blur=2';
    return `${COVERS_URL}/b/${key}/${value}-${size}.jpg`;
  },

  getAuthorPortraitUrl: (olid: string, size: 'S' | 'M' | 'L' = 'M') => {
    return `${COVERS_URL}/a/olid/${olid}-${size}.jpg`;
  },

  getOpenLibraryUrl: (key: string) => {
    return `${BASE_URL}${key}`;
  },

  getMetadataUrl: (key: string, format: 'json' | 'rdf' | 'yml' = 'json') => {
    const cleanKey = key.startsWith('/') ? key : `/${key}`;
    return `${BASE_URL}${cleanKey}.${format}`;
  }
};
