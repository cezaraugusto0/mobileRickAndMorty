import { Component, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSegment, IonSegmentButton, IonLabel,
  IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent,
  IonCard, IonCardContent, IonSpinner, IonButton, IonIcon, IonSkeletonText, IonNote
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { alertCircleOutline, searchOutline, calendarOutline } from 'ionicons/icons';
import { Episode, EpisodeFilters, RickMortyService } from '../../services/rick-morty.service';

/** Código no formato S01E01, S1E1, S01 (só temporada) etc. */
const CODE_REGEX = /^S\d{1,2}(E\d{1,2})?$/i;

@Component({
  selector: 'app-episodes',
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSegment, IonSegmentButton, IonLabel,
    IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent,
    IonCard, IonCardContent, IonSpinner, IonButton, IonIcon, IonSkeletonText, IonNote
  ],
  templateUrl: './episodes.page.html',
  styleUrl: './episodes.page.css'
})
export class EpisodesPage implements OnInit {
  episodes: Episode[] = [];
  total = 0;
  page = 1;
  hasMore = false;

  loading = false;
  loadingMore = false;
  error = false;

  query = '';
  season = ''; // '' = todas, ou 'S01'...'S05'
  readonly seasons = ['S01', 'S02', 'S03', 'S04', 'S05'];

  private requestId = 0;

  constructor(private api: RickMortyService) {
    addIcons({ alertCircleOutline, searchOutline, calendarOutline });
  }

  ngOnInit(): void {
    this.reload();
  }

  /** Monta os filtros aceitos pela API: `name` ou `episode` (código). */
  private buildFilters(): EpisodeFilters {
    const q = this.query.trim();
    if (q && CODE_REGEX.test(q)) {
      return { episode: q.toUpperCase() };
    }
    if (q) {
      return { name: q, episode: this.season || undefined };
    }
    return { episode: this.season || undefined };
  }

  onSearch(ev: Event): void {
    this.query = ((ev as CustomEvent).detail.value ?? '') as string;
    this.reload();
  }

  onSeason(ev: Event): void {
    this.season = (((ev as CustomEvent).detail.value ?? '') as string).toString();
    this.reload();
  }

  onRefresh(ev: Event): void {
    this.reload(() => (ev.target as HTMLIonRefresherElement).complete());
  }

  reload(done?: () => void): void {
    const id = ++this.requestId;
    this.loading = true;
    this.loadingMore = false;
    this.error = false;
    this.page = 1;

    this.api.getEpisodes(1, this.buildFilters()).subscribe({
      next: (res) => {
        if (id !== this.requestId) return;
        this.episodes = res.results;
        this.total = res.info.count;
        this.hasMore = !!res.info.next;
        this.loading = false;
        done?.();
      },
      error: () => {
        if (id !== this.requestId) return;
        this.episodes = [];
        this.total = 0;
        this.hasMore = false;
        this.error = true;
        this.loading = false;
        done?.();
      }
    });
  }

  loadMore(ev: Event): void {
    const target = ev.target as HTMLIonInfiniteScrollElement;
    if (!this.hasMore || this.loadingMore || this.loading) {
      target.complete();
      return;
    }
    const id = this.requestId;
    this.loadingMore = true;
    this.api.getEpisodes(this.page + 1, this.buildFilters()).subscribe({
      next: (res) => {
        if (id !== this.requestId) { target.complete(); return; }
        this.page += 1;
        this.episodes = [...this.episodes, ...res.results];
        this.hasMore = !!res.info.next;
        this.loadingMore = false;
        target.complete();
      },
      error: () => {
        if (id !== this.requestId) { target.complete(); return; }
        this.loadingMore = false;
        this.error = true;
        target.complete();
      }
    });
  }

  retry(): void {
    if (this.episodes.length === 0) {
      this.reload();
      return;
    }
    const id = this.requestId;
    this.error = false;
    this.loadingMore = true;
    this.api.getEpisodes(this.page + 1, this.buildFilters()).subscribe({
      next: (res) => {
        if (id !== this.requestId) return;
        this.page += 1;
        this.episodes = [...this.episodes, ...res.results];
        this.hasMore = !!res.info.next;
        this.loadingMore = false;
      },
      error: () => {
        if (id !== this.requestId) return;
        this.loadingMore = false;
        this.error = true;
      }
    });
  }

  /** Extrai temporada e número do episódio do código (ex.: S03E07 → 3 e 7). */
  parse(code: string): { season: number; number: number } {
    const m = /^S(\d+)E(\d+)$/i.exec(code);
    return m ? { season: +m[1], number: +m[2] } : { season: 0, number: 0 };
  }

  /** A API devolve datas em inglês (ex.: "December 2, 2013"); exibe em pt-BR. */
  formatDate(d: string): string {
    const parsed = new Date(`${d} 12:00:00`);
    return isNaN(parsed.getTime())
      ? d
      : parsed.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  }
}
