import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

export interface BibliotecaTrack {
  name: string;
  artist: string;
  album: string;
  description: string;
  uri: string;
}

@Component({
  selector: 'app-biblioteca',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './biblioteca.component.html',
  styleUrls: ['./biblioteca.component.scss'],
})
export class BibliotecaComponent {
  searchQuery = '';

  tracks: BibliotecaTrack[] = [
    {
      name: 'Blinding Lights',
      artist: 'The Weeknd',
      album: 'After Hours',
      description: 'Un clásico synth-pop que marcó una era.',
      uri: 'spotify:track:0VjIjW4GlUZAMYd2vXMi3b',
    },
    {
      name: 'Levitating',
      artist: 'Dua Lipa',
      album: 'Future Nostalgia',
      description: 'Ritmo disco-pop con toques funk.',
      uri: 'spotify:track:463CkQjx2Zk1yXoBuierM9',
    },
    {
      name: 'Save Your Tears',
      artist: 'The Weeknd',
      album: 'After Hours',
      description: 'Balada synth-pop con toques ochenteros.',
      uri: 'spotify:track:5QO79kh1waicV47BqGRL3g',
    },
    {
      name: 'Peaches',
      artist: 'Justin Bieber',
      album: 'Justice',
      description: 'Colaboración pop con sonido fresco.',
      uri: 'spotify:track:4iJyoBOLtHqaGxP12qzhQI',
    },
    {
      name: 'Good 4 U',
      artist: 'Olivia Rodrigo',
      album: 'SOUR',
      description: 'Pop-punk con energía juvenil.',
      uri: 'spotify:track:4ZtFanR9U6ndgddUvNcjcG',
    },
  ];

  get filteredTracks(): BibliotecaTrack[] {
    const q = this.searchQuery.toLowerCase().trim();
    if (!q) return this.tracks;
    return this.tracks.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }
}