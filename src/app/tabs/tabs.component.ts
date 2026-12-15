import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { peopleOutline, people, tvOutline, tv } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="personagens" href="/personagens">
          <ion-icon aria-hidden="true" name="people-outline"></ion-icon>
          <ion-label>Personagens</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="episodios" href="/episodios">
          <ion-icon aria-hidden="true" name="tv-outline"></ion-icon>
          <ion-label>Episódios</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `
})
export class TabsComponent {
  constructor() {
    addIcons({ peopleOutline, people, tvOutline, tv });
  }
}
