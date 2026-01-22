<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom" class="bg-background-dark/95 backdrop-blur-xl border-t border-white/5 pb-8 pt-4 px-6 border-none">
        
        <!-- Dashboard Tab -->
        <ion-tab-button tab="dashboard" href="/tabs/dashboard" class="group bg-transparent opacity-60 hover:opacity-100 [.tab-selected]:opacity-100 transition-opacity">
           <div class="px-4 py-1 rounded-full transition-colors mb-1.5 group-[.tab-selected]:bg-primary/20">
              <ion-icon aria-hidden="true" :icon="statsChartOutline" class="text-white text-2xl" />
           </div>
           <ion-label class="text-[10px] font-bold uppercase tracking-widest text-white">Status</ion-label>
        </ion-tab-button>

        <!-- Larder Tab -->
        <ion-tab-button tab="larder" href="/tabs/larder" class="group bg-transparent opacity-60 hover:opacity-100 [.tab-selected]:opacity-100 transition-opacity">
           <div class="px-4 py-1 rounded-full transition-colors mb-1.5 group-[.tab-selected]:bg-primary/20">
              <ion-icon aria-hidden="true" :icon="listOutline" class="text-white text-2xl" />
           </div>
           <ion-label class="text-[10px] font-bold uppercase tracking-widest text-white">Invt</ion-label>
        </ion-tab-button>

        <!-- Scan Tab -->
        <ion-tab-button tab="scan" href="/tabs/scan" class="group bg-transparent opacity-60 hover:opacity-100 [.tab-selected]:opacity-100 transition-opacity">
           <div class="px-4 py-1 rounded-full transition-colors mb-1.5 group-[.tab-selected]:bg-primary/20">
              <ion-icon aria-hidden="true" :icon="cameraOutline" class="text-white text-2xl" />
           </div>
           <ion-label class="text-[10px] font-bold uppercase tracking-widest text-white">Scan</ion-label>
        </ion-tab-button>

      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { statsChartOutline, listOutline, cameraOutline } from 'ionicons/icons';
</script>
