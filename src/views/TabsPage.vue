<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom" class="bg-background-dark/95 backdrop-blur-xl border-t border-white/5 pb-8 pt-4 px-6">
        <ion-tab-button tab="dashboard" href="/tabs/dashboard" class="group">
          <ion-icon aria-hidden="true" :icon="statsChartOutline" class="text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors" />
          <ion-label class="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors">Status</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="larder" href="/tabs/larder" class="group">
          <ion-icon aria-hidden="true" :icon="listOutline" class="text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors" />
          <ion-label class="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors">Invt</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="scan" href="/tabs/scan" class="group">
          <ion-icon aria-hidden="true" :icon="cameraOutline" class="text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors" />
          <ion-label class="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-primary-highlight [.tab-selected_&]:text-primary-highlight transition-colors">Scan</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { statsChartOutline, listOutline, cameraOutline } from 'ionicons/icons';
</script>
