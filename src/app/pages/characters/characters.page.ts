import { Component, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSelect, IonSelectOption,
  IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent,
  IonCard, IonSpinner, IonButton, IonIcon, IonSkeletonText, IonNote
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { alertCircleOutline, searchOutline, locationOutline, planetOutline } from 'ionicons/icons';
import { Character, CharacterFilters, RickMortyService } from '../../services/rick-morty.service';

@Component({
  selector: 'app-characters',
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSelect, IonSelectOption,
    IonRefresher, IonRefresherContent, IonInfiniteScroll, IonInfiniteScrollContent,
    IonCard, IonSpinner, IonButton, IonIcon, IonSkeletonText, IonNote
  ],
  templateUrl: './characters.page.html',
  styleUrl: './characters.page.css'
})
export class CharactersPage implements OnInit {
  characters: Character[] = [];
  total = 0;
  page = 1;
  hasMore = false;

  loading = false;       // carregamento inicial / nova busca
  loadingMore = false;   // próxima página
  error = false;

  filters: CharacterFilters = { name: '', status: '', gender: '' };

  private requestId = 0; // descarta respostas antigas quando o usuário muda o filtro rapidamente

  constructor(private api: RickMortyService) {
    addIcons({ alertCircleOutline, searchOutline, locationOutline, planetOutline });
  }

  ngOnInit(): void {
    this.reload();
  }

  onSearch(ev: Event): void {
    this.filters.name = ((ev as CustomEvent).detail.value ?? '') as string;
    this.reload();
  }

  onFilter(field: 'status' | 'gender', ev: Event): void {
    this.filters[field] = ((ev as CustomEvent).detail.value ?? '') as string;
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

    this.api.getCharacters(1, this.filters).subscribe({
      next: (res) => {
        if (id !== this.requestId) return;
        this.characters = res.results;
        this.total = res.info.count;
        this.hasMore = !!res.info.next;
        this.loading = false;
        done?.();
      },
      error: () => {
        if (id !== this.requestId) return;
        this.characters = [];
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
    this.api.getCharacters(this.page + 1, this.filters).subscribe({
      next: (res) => {
        if (id !== this.requestId) { target.complete(); return; }
        this.page += 1;
        this.characters = [...this.characters, ...res.results];
        this.hasMore = !!res.info.next;
        this.loadingMore = false;
        target.complete();
      },
      error: () => {
        if (id !== this.requestId) { target.complete(); return; }
        this.loadingMore = false;
        this.error = true; // mantém a lista atual e oferece "tentar novamente"
        target.complete();
      }
    });
  }

  retry(): void {
    if (this.characters.length === 0) {
      this.reload();
      return;
    }
    // Falha ao carregar mais: tenta a mesma próxima página novamente.
    const id = this.requestId;
    this.error = false;
    this.loadingMore = true;
    this.api.getCharacters(this.page + 1, this.filters).subscribe({
      next: (res) => {
        if (id !== this.requestId) return;
        this.page += 1;
        this.characters = [...this.characters, ...res.results];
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

  statusLabel(s: Character['status']): string {
    return s === 'Alive' ? 'Vivo' : s === 'Dead' ? 'Morto' : 'Desconhecido';
  }

  statusClass(s: Character['status']): string {
    return s === 'Alive' ? 'alive' : s === 'Dead' ? 'dead' : '';
  }

  genderLabel(g: Character['gender']): string {
    switch (g) {
      case 'Female': return 'Feminino';
      case 'Male': return 'Masculino';
      case 'Genderless': return 'Sem gênero';
      default: return 'Desconhecido';
    }
  }

  trackById(_: number, c: Character): number {
    return c.id;
  }
}
