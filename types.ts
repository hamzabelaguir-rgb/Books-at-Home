
export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
  subject?: string[];
  author_key?: string[];
  language?: string[];
  availability?: {
    status: string;
    available_to_browse?: boolean;
    available_to_borrow?: boolean;
    available_to_waitlist?: boolean;
    is_readable?: boolean;
    identifier?: string;
  };
}

export interface Author {
  key: string;
  name: string;
  birth_date?: string;
  death_date?: string;
  top_work?: string;
  work_count?: number;
  top_subjects?: string[];
}

export interface BookDetail extends Book {
  description?: string | { value: string };
  subjects?: string[];
  publish_date?: string;
  number_of_pages?: number;
}

export interface AuthorDetail extends Author {
  bio?: string | { value: string };
  alternate_names?: string[];
  links?: { title: string; url: string }[];
}

export type SortOption = 'relevance' | 'new' | 'old' | 'random';

export type ViewState = 'HOME' | 'BOOK_DETAIL' | 'AUTHOR_DETAIL' | 'SEARCH_RESULTS' | 'LIBRARIES' | 'PRIVACY' | 'DISCLAIMER' | 'DMCA' | 'ABOUT';
