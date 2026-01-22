<template>
  <ion-page>
    <div :class="[
      isDark ? 'bg-background-dark text-white' : 'bg-background-light text-primary',
      'font-display overflow-x-hidden min-h-screen relative selection:bg-primary-highlight pb-24'
    ]">

      <!-- Top Status Header -->
      <header class="relative z-10 flex items-center justify-between p-4 pt-12 pb-2 bg-gradient-to-b from-background-dark to-transparent">
        <div class="flex flex-col">
          <h2 :class="[isDark ? 'text-white' : 'text-primary', 'text-2xl font-extrabold leading-tight tracking-tight']">PANTRY HEALTH</h2>
          <div class="flex items-center gap-2 mt-1">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-good opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-status-good"></span>
            </span>
            <span class="text-status-good text-xs font-bold uppercase tracking-[0.15em]">System Secure</span>
          </div>
        </div>
        <div class="flex items-center justify-end gap-3">
          <button @click="toggleTheme" 
            :class="[isDark ? 'bg-primary/20 text-white border-white/10' : 'bg-primary/10 text-primary border-primary/10', 'flex items-center justify-center rounded-full h-10 w-10 hover:bg-primary/40 transition-colors border']">
            <span class="material-symbols-outlined" style="font-size: 24px;">{{ isDark ? 'light_mode' : 'dark_mode' }}</span>
          </button>
          <button 
            :class="[isDark ? 'bg-primary/20 text-white border-white/10' : 'bg-primary/10 text-primary border-primary/10', 'flex items-center justify-center rounded-full h-10 w-10 hover:bg-primary/40 transition-colors border']">
            <span class="material-symbols-outlined" style="font-size: 24px;">notifications</span>
          </button>
        </div>
      </header>
      
      <main class="relative z-10 flex flex-col gap-6 p-4">
        <!-- Supply Gauge Section (Custom HUD Component) -->
        <div class="flex flex-col items-center justify-center py-4 relative">
          <div class="relative w-72 h-72 flex items-center justify-center">
            <!-- SVG Gauge -->
            <svg class="w-full h-full transform -rotate-90 filter drop-shadow-lg">
              <!-- Background Circle -->
              <circle cx="144" cy="144" fill="transparent" r="110" stroke="#1c2426" stroke-width="16"></circle>
              <!-- Progress Circle (Animated via CSS) -->
              <circle class="animate-gauge" cx="144" cy="144" fill="transparent" r="110" stroke="#2d6a78" stroke-dasharray="691" stroke-dashoffset="345" stroke-linecap="round" stroke-width="16"></circle>
            </svg>
            <!-- Inner Data Display -->
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Total Items</span>
              <span :class="[isDark ? 'text-white' : 'text-primary', 'text-7xl font-bold tracking-tighter tabular-nums drop-shadow-md']">{{ totalItems }}</span>
              <span :class="[isDark ? 'text-white/80' : 'text-primary/80', 'text-xl font-medium']">UNITS</span>
            </div>
          </div>
          <!-- Secondary Goal Stat -->
          <div class="flex items-center gap-2 bg-surface-dark px-4 py-1.5 rounded-full border border-white/5 shadow-lg -mt-4">
            <span class="text-gray-400 text-xs font-medium">Goal: 500 Units</span>
            <div class="h-3 w-[1px] bg-white/10"></div>
            <span class="text-primary-highlight text-xs font-bold">{{ Math.min(100, Math.round((totalItems / 500) * 100)) }}%</span>
          </div>
        </div>

        <!-- Tactical Alert Badges (Priority Actions) -->
        <div class="grid grid-cols-2 gap-3">
          <!-- Critical Alert (Expired) -->
          <button @click="router.push({ path: '/tabs/larder', query: { filter: 'Expired' } })" class="flex flex-col p-4 rounded-xl bg-gradient-to-br from-red-950/40 to-red-900/10 border border-red-900/50 relative overflow-hidden group">
            <div class="absolute top-0 right-0 p-2 opacity-50 group-hover:opacity-100 transition-opacity">
              <span class="material-symbols-outlined text-alert-critical">chevron_right</span>
            </div>
            <div class="flex items-center justify-center w-10 h-10 rounded-lg bg-red-500/10 text-alert-critical mb-3">
              <span class="material-symbols-outlined filled">warning</span>
            </div>
            <div class="flex flex-col items-start gap-0.5">
              <span class="text-3xl font-bold text-white tabular-nums">{{ expiredCount }}</span>
              <span class="text-alert-critical text-sm font-bold uppercase tracking-wider">Expired</span>
            </div>
            <div class="absolute bottom-0 left-0 w-full h-1 bg-alert-critical/30"></div>
          </button>
          
          <!-- Warning Alert (Expiring) -->
          <button @click="router.push({ path: '/tabs/larder', query: { filter: 'Expiring' } })" class="flex flex-col p-4 rounded-xl bg-gradient-to-br from-orange-950/40 to-orange-900/10 border border-orange-900/50 relative overflow-hidden group">
             <div class="absolute top-0 right-0 p-2 opacity-50 group-hover:opacity-100 transition-opacity">
               <span class="material-symbols-outlined text-alert-warning">chevron_right</span>
             </div>
             <div class="flex items-center justify-center w-10 h-10 rounded-lg bg-orange-500/10 text-alert-warning mb-3">
               <span class="material-symbols-outlined">schedule</span>
             </div>
             <div class="flex flex-col items-start gap-0.5">
               <span class="text-3xl font-bold text-white tabular-nums">{{ expiringSoon }}</span>
               <span class="text-alert-warning text-sm font-bold uppercase tracking-wider">Expiring</span>
             </div>
             <div class="absolute bottom-0 left-0 w-full h-1 bg-alert-warning/30"></div>
          </button>
        </div>

        <!-- Section Divider -->
        <div class="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full my-2"></div>

        <!-- Category Status List -->
        <div class="flex flex-col gap-4">
          <div class="flex justify-between items-end px-1">
             <h3 :class="[isDark ? 'text-white' : 'text-primary', 'text-sm font-bold uppercase tracking-wider text-opacity-90']">Category Status</h3>
             <button class="text-primary-highlight text-xs font-bold uppercase hover:text-white transition-colors">Details</button>
          </div>
          
          <div class="flex flex-col gap-3">
             <!-- Water Simulator -->
             <!-- Water Simulator -->
             <div :class="[isDark ? 'bg-surface-dark border-white/5' : 'bg-white border-black/5', 'border rounded-lg p-4 flex flex-col gap-3 shadow-md']">
                 <div class="flex justify-between items-start">
                     <div class="flex gap-3">
                         <div class="w-10 h-10 rounded bg-primary/20 flex items-center justify-center text-primary-highlight">
                             <span class="material-symbols-outlined">water_drop</span>
                         </div>
                         <div>
                             <p :class="[isDark ? 'text-white' : 'text-primary', 'text-base font-bold leading-tight']">Water</p>
                             <p class="text-gray-500 text-xs mt-0.5">N/A • <span class="text-status-good">Secure</span></p>
                         </div>
                     </div>
                     <span :class="[isDark ? 'text-white' : 'text-primary', 'text-lg font-bold']">100%</span>
                 </div>
                 <div class="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                     <div class="h-full bg-status-good w-full rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
                 </div>
             </div>
          </div>
        </div>
      </main>

      <!-- FAB for Scan -->
      <div class="fixed bottom-24 right-5 z-40">
        <button @click="router.push('/tabs/scan')" class="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-highlight text-white shadow-glow hover:scale-105 active:scale-95 transition-transform duration-200 group">
          <span class="material-symbols-outlined group-hover:rotate-90 transition-transform duration-300">add</span>
        </button>
      </div>

    </div>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { useInventoryStore } from '@/stores/inventory';
import { useTheme } from '@/services/ThemeService';
import { onMounted, computed } from 'vue';

const router = useRouter();
const store = useInventoryStore();
const { toggleTheme, isDark } = useTheme();

const totalItems = computed(() => store.totalItems);
const expiringSoon = computed(() => store.expiringSoon);
const expiredCount = computed(() => store.expiredCount);

onMounted(async () => {
    await store.initialize();
});
</script>
