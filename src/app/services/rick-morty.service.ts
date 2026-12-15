import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';

const BASE_URL = 'https://rickandmortyapi.com/api';

export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
}

export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string; // ex.: S01E01
  characters: string[];
}

export interface ApiPage<T> {
  info: PageInfo;
  results: T[];
}

export interface CharacterFilters {
  name?: string;
  status?: string;
  gender?: string;
  species?: string;
}

export interface EpisodeFilters {
  name?: string;
  episode?: string;
}

/** Resultado vazio retornado quando a API responde 404 ("There is nothing here"). */
function emptyPage<T>(): ApiPage<T> {
  return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
}

@Injectable({ providedIn: 'root' })
export class RickMortyService {
  constructor(private http: HttpClient) {}

  getCharacters(page: number, filters: CharacterFilters = {}): Observable<ApiPage<Character>> {
    return this.get<Character>('character', page, filters as Record<string, string | undefined>);
  }

  getEpisodes(page: number, filters: EpisodeFilters = {}): Observable<ApiPage<Episode>> {
    return this.get<Episode>('episode', page, filters as Record<string, string | undefined>);
  }

  private get<T>(resource: string, page: number, filters: Record<string, string | undefined>): Observable<ApiPage<T>> {
    let params = new HttpParams().set('page', page);
    for (const [key, value] of Object.entries(filters)) {
      if (value && value.trim()) {
        params = params.set(key, value.trim());
      }
    }
    return this.http.get<ApiPage<T>>(`${BASE_URL}/${resource}`, { params }).pipe(
      catchError((err: HttpErrorResponse) => {
        // A API devolve 404 quando o filtro não encontra nada: isso é "sem resultados", não falha.
        if (err.status === 404) {
          return of(emptyPage<T>());
        }
        return throwError(() => err);
      })
    );
  }
}
