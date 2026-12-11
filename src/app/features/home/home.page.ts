import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface SpotifyTrack {
  name: string;
  artist: string;
  description: string;
  uri: string;
}

interface AdItem {
  id: number;
  tag: string;
  title: string;
  description: string;
  gradient: string;
}

interface Artist {
  name: string;
  genre: string;
  initial: string;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady: (IFrameAPI: any) => void;
    SpotifyIframeApi: any;
  }
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, NavbarComponent],
})
export class HomePage implements AfterViewInit, OnDestroy {
  @ViewChild('spotifyContainer', { static: false }) spotifyContainer!: ElementRef<HTMLDivElement>;
  @ViewChild(IonContent) content!: IonContent;

  featured: AdItem[] = [
    {
      id: 1,
      tag: 'NUEVO LANZAMIENTO',
      title: 'Álbum de Yoru',
      description: 'Descubre las últimas mezclas exclusivas de la temporada.',
      gradient: 'linear-gradient(135deg, #6b528f, #211b30)',
    },
    {
      id: 2,
      tag: 'ARTISTA DEL MES',
      title: 'The Weeknd',
      description: 'Repasa los éxitos que marcaron su carrera.',
      gradient: 'linear-gradient(135deg, #51416f, #201d30)',
    },
    {
      id: 3,
      tag: 'PLAYLIST',
      title: 'Noches de Yoru',
      description: 'Una selección curada para tus momentos más íntimos.',
      gradient: 'linear-gradient(135deg, #a47dd7, #6b528f)',
    },
  ];

  artists: Artist[] = [
    { name: 'The Weeknd', genre: 'R&B / Pop', initial: 'T' },
    { name: 'Dua Lipa', genre: 'Pop / Dance', initial: 'D' },
    { name: 'Olivia Rodrigo', genre: 'Pop / Rock', initial: 'O' },
    { name: 'Justin Bieber', genre: 'Pop', initial: 'J' },
    { name: 'Bad Bunny', genre: 'Reggaetón', initial: 'B' },
  ];

  playlist: SpotifyTrack[] = [
    {
      name: 'Blinding Lights',
      artist: 'The Weeknd',
      description: 'Un clásico synth-pop que marcó una era.',
      uri: 'spotify:track:0VjIjW4GlUZAMYd2vXMi3b',
    },
    {
      name: 'Levitating',
      artist: 'Dua Lipa',
      description: 'Ritmo disco-pop con toques funk.',
      uri: 'spotify:track:463CkQjx2Zk1yXoBuierM9',
    },
    {
      name: 'Save Your Tears',
      artist: 'The Weeknd',
      description: 'Balada synth-pop con toques ochenteros.',
      uri: 'spotify:track:5QO79kh1waicV47BqGRL3g',
    },
    {
      name: 'Peaches',
      artist: 'Justin Bieber',
      description: 'Colaboración pop con sonido fresco.',
      uri: 'spotify:track:4iJyoBOLtHqaGxP12qzhQI',
    },
    {
      name: 'Good 4 U',
      artist: 'Olivia Rodrigo',
      description: 'Pop-punk con energía juvenil.',
      uri: 'spotify:track:4ZtFanR9U6ndgddUvNcjcG',
    },
  ];

  currentIndex = 0;
  searchQuery = '';
  filterFavoritesActive = false;
  favorites = new Set<string>();

  private embedController: any = null;
  private iframeApiReady = false;

  constructor(public auth: AuthService, private router: Router) {
    const saved = localStorage.getItem('yoru_favs_spotify');
    if (saved) {
      try {
        this.favorites = new Set(JSON.parse(saved));
      } catch {}
    }
  }

  get welcomeName(): string {
    return this.auth.user()?.username || 'oyente';
  }

  get countLabel(): string {
    return `${this.playlist.length} canciones`;
  }

  get visibleSongs(): { song: SpotifyTrack; index: number }[] {
    const q = this.searchQuery.toLowerCase().trim();
    return this.playlist
      .map((song, index) => ({ song, index }))
      .filter(({ song }) =>
        song.name.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q)
      )
      .filter(({ song }) =>
        !this.filterFavoritesActive || this.favorites.has(song.uri)
      );
  }

  get currentSong(): SpotifyTrack | null {
    return this.playlist[this.currentIndex] || null;
  }

  isFavorite(song: SpotifyTrack | null): boolean {
    return song ? this.favorites.has(song.uri) : false;
  }

  openAd(ad: AdItem): void {
    console.log('Anuncio abierto:', ad.title);
  }

  openArtist(artist: Artist): void {
    console.log('Artista seleccionado:', artist.name);
    this.searchQuery = artist.name;
  }

  ngAfterViewInit(): void {
    this.loadSpotifyApi();
  }

  private loadSpotifyApi(): void {
    if (window.SpotifyIframeApi) {
      this.iframeApiReady = true;
      this.createEmbed();
      return;
    }
    window.onSpotifyIframeApiReady = (IFrameAPI: any) => {
      window.SpotifyIframeApi = IFrameAPI;
      this.iframeApiReady = true;
      this.createEmbed();
    };
    if (!document.querySelector('script[src*="open.spotify.com/embed/iframe-api"]')) {
      const script = document.createElement('script');
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      document.body.appendChild(script);
    }
  }

  private createEmbed(): void {
    if (!this.spotifyContainer || !this.currentSong) return;
    if (this.embedController && this.embedController.destroy) {
      try {
        this.embedController.destroy();
      } catch {}
    }
    const element = this.spotifyContainer.nativeElement;
    element.innerHTML = '';
    const options = {
      width: '100%',
      height: '152',
      uri: this.currentSong.uri,
    };
    const callback = (EmbedController: any) => {
      this.embedController = EmbedController;
    };
    window.SpotifyIframeApi.createController(element, options, callback);
  }

  playSong(index: number): void {
    this.currentIndex = index;
    setTimeout(() => this.createEmbed(), 0);
  }

  toggleFavorite(song: SpotifyTrack): void {
    if (this.favorites.has(song.uri)) this.favorites.delete(song.uri);
    else this.favorites.add(song.uri);
    localStorage.setItem('yoru_favs_spotify', JSON.stringify([...this.favorites]));
  }

  toggleLikeCurrent(): void {
    if (this.currentSong) this.toggleFavorite(this.currentSong);
  }

  toggleFilterFavorites(): void {
    this.filterFavoritesActive = !this.filterFavoritesActive;
  }

  scrollTop(): void {
    this.content.scrollToTop(300);
  }

  scrollLibrary(): void {
    const el = document.getElementById('library');
    if (el) this.content.scrollToPoint(0, el.offsetTop - 20, 300);
  }

  scrollPlayer(): void {
    const el = document.getElementById('player');
    if (el) this.content.scrollToPoint(0, el.offsetTop - 20, 300);
  }

  goToBiblioteca(): void {
    this.router.navigate(['/biblioteca']);
  }

  logout(): void {
    this.auth.logout();
  }

  ngOnDestroy(): void {
    if (this.embedController && this.embedController.destroy) {
      try {
        this.embedController.destroy();
      } catch {}
    }
  }
}